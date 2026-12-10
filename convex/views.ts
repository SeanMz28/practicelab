import { v } from "convex/values"
import { mutation, query } from "./_generated/server"
import type { MutationCtx } from "./_generated/server"
import type { Doc, Id } from "./_generated/dataModel"
import { authComponent } from "./auth"
import { requireTutor } from "./users"
import { canAccessAssessment, canAccessNote } from "./access"

const itemTypeValidator = v.union(v.literal("note"), v.literal("assessment"))
type ItemType = "note" | "assessment"

/** Deletes the recorded views of a note or assessment, for when it is deleted. */
export async function removeItemViews(ctx: MutationCtx, itemType: ItemType, itemId: string) {
  const views = await ctx.db
    .query("contentViews")
    .withIndex("by_item", (q) => q.eq("itemType", itemType).eq("itemId", itemId))
    .collect()
  for (const view of views) await ctx.db.delete(view._id)
}

/**
 * Called once when a note or assessment page opens. Records signed-in students only: signed-out
 * visitors and tutors (also in student view, which the server cannot see) are skipped, and so is
 * anything the student cannot open (hidden, locked, or still behind a password).
 */
export const record = mutation({
  args: { itemType: itemTypeValidator, itemId: v.string() },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", authUser._id))
      .unique()
    if (profile?.role === "tutor") return

    let courseId: Id<"courses">
    let itemId: string
    if (args.itemType === "note") {
      const noteId = ctx.db.normalizeId("notes", args.itemId)
      const note = noteId && (await ctx.db.get(noteId))
      if (!note || !(await canAccessNote(ctx, note._id))) return
      courseId = note.courseId
      itemId = note._id
    } else {
      const assessmentId = ctx.db.normalizeId("assessments", args.itemId)
      const assessment = assessmentId && (await ctx.db.get(assessmentId))
      if (!assessment || !(await canAccessAssessment(ctx, assessment._id))) return
      courseId = assessment.courseId
      itemId = assessment._id
    }

    const now = new Date().toISOString()
    const existing = await ctx.db
      .query("contentViews")
      .withIndex("by_user_item", (q) =>
        q.eq("userId", authUser._id).eq("itemType", args.itemType).eq("itemId", itemId),
      )
      .unique()
    if (existing) {
      await ctx.db.patch(existing._id, {
        courseId,
        lastViewedAt: now,
        viewCount: existing.viewCount + 1,
      })
    } else {
      await ctx.db.insert("contentViews", {
        userId: authUser._id,
        courseId,
        itemType: args.itemType,
        itemId,
        firstViewedAt: now,
        lastViewedAt: now,
        viewCount: 1,
      })
    }
  },
})

export type AssessmentProgress = "in-progress" | "submitted" | "needs-grading" | "graded"

const attemptProgress: Record<Doc<"assessmentAttempts">["status"], AssessmentProgress> = {
  submitted: "submitted",
  pending: "needs-grading",
  graded: "graded",
}

/**
 * Who has opened what in a course, for tutors. `students` is everyone who has opened a note or
 * assessment in the course, or started or submitted one of its assessments (there is no
 * enrolment, so this is the course's class list). Tutors are left out everywhere.
 */
export const courseActivity = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    await requireTutor(ctx)

    const [views, assessments] = await Promise.all([
      ctx.db
        .query("contentViews")
        .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
        .collect(),
      ctx.db
        .query("assessments")
        .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
        .collect(),
    ])

    const attempts: Doc<"assessmentAttempts">[] = []
    const drafts: Doc<"assessmentDrafts">[] = []
    await Promise.all(
      assessments.map(async (assessment) => {
        const [assessmentAttempts, assessmentDrafts] = await Promise.all([
          ctx.db
            .query("assessmentAttempts")
            .withIndex("by_assessmentId", (q) => q.eq("assessmentId", assessment._id))
            .collect(),
          ctx.db
            .query("assessmentDrafts")
            .withIndex("by_assessmentId", (q) => q.eq("assessmentId", assessment._id))
            .collect(),
        ])
        attempts.push(...assessmentAttempts)
        drafts.push(...assessmentDrafts)
      }),
    )

    const userIds = new Set([
      ...views.map((view) => view.userId),
      ...attempts.map((attempt) => attempt.userId),
      ...drafts.map((draft) => draft.userId),
    ])
    const students = (
      await Promise.all(
        Array.from(userIds).map(async (id) => {
          const [user, profile] = await Promise.all([
            authComponent.getAnyUserById(ctx, id),
            ctx.db
              .query("userProfiles")
              .withIndex("by_userId", (q) => q.eq("userId", id))
              .unique(),
          ])
          if (!user || profile?.role === "tutor") return null
          return { id, name: profile?.username ?? user.name, email: user.email }
        }),
      )
    )
      .filter((student): student is NonNullable<typeof student> => student !== null)
      .sort((a, b) => a.name.localeCompare(b.name))
    const studentIds = new Set(students.map((student) => student.id))

    // Each student's furthest point in each assessment: their latest attempt, else a draft.
    type Progress = {
      assessmentId: Id<"assessments">
      userId: string
      status: AssessmentProgress
      attemptCount: number
      at: string
    }
    const progress = new Map<string, Progress>()
    for (const draft of drafts) {
      progress.set(`${draft.assessmentId} ${draft.userId}`, {
        assessmentId: draft.assessmentId,
        userId: draft.userId,
        status: "in-progress",
        attemptCount: 0,
        at: draft.updatedAt,
      })
    }
    for (const attempt of attempts) {
      const key = `${attempt.assessmentId} ${attempt.userId}`
      const current = progress.get(key)
      const attemptCount = (current?.attemptCount ?? 0) + 1
      if (!current || current.status === "in-progress" || attempt.completedAt > current.at) {
        progress.set(key, {
          assessmentId: attempt.assessmentId,
          userId: attempt.userId,
          status: attemptProgress[attempt.status],
          attemptCount,
          at: attempt.completedAt,
        })
      } else {
        current.attemptCount = attemptCount
      }
    }

    return {
      students,
      views: views
        .filter((view) => studentIds.has(view.userId))
        .map(({ userId, itemType, itemId, firstViewedAt, lastViewedAt, viewCount }) => ({
          userId,
          itemType,
          itemId,
          firstViewedAt,
          lastViewedAt,
          viewCount,
        })),
      assessmentProgress: Array.from(progress.values())
        .filter((entry) => studentIds.has(entry.userId))
        .map(({ assessmentId, userId, status, attemptCount }) => ({
          assessmentId,
          userId,
          status,
          attemptCount,
        })),
    }
  },
})
