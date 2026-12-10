import { v } from "convex/values"
import { internalMutation, mutation, query } from "./_generated/server"
import type { MutationCtx } from "./_generated/server"
import type { Id } from "./_generated/dataModel"
import { requireTutor } from "./users"

// Tutors enrol students in courses. A student can only open a course, and take its assessments,
// once enrolled (see canAccessCourse in access.ts), and their grades and stats only count the
// courses they are enrolled in.

/** Every enrolment, for the tutor's Students and course pages. */
export const listForTutor = query({
  args: {},
  handler: async (ctx) => {
    await requireTutor(ctx)
    const enrolments = await ctx.db.query("enrolments").collect()
    return enrolments.map(({ userId, courseId, enrolledAt }) => ({ userId, courseId, enrolledAt }))
  },
})

async function findEnrolment(ctx: MutationCtx, userId: string, courseId: Id<"courses">) {
  return ctx.db
    .query("enrolments")
    .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", courseId))
    .unique()
}

export const enrol = mutation({
  args: { userId: v.string(), courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const tutor = await requireTutor(ctx)
    if (!(await ctx.db.get(args.courseId))) throw new Error("Course not found")
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique()
    if (!profile) throw new Error("Student not found")
    if (profile.role === "tutor") throw new Error("Tutors can already open every course")

    const existing = await findEnrolment(ctx, args.userId, args.courseId)
    if (existing) return existing._id
    return ctx.db.insert("enrolments", {
      userId: args.userId,
      courseId: args.courseId,
      enrolledAt: new Date().toISOString(),
      enrolledBy: tutor._id,
    })
  },
})

/** Removes a student from a course. Their work is kept, and comes back if they are enrolled again. */
export const unenrol = mutation({
  args: { userId: v.string(), courseId: v.id("courses") },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    const existing = await findEnrolment(ctx, args.userId, args.courseId)
    if (existing) await ctx.db.delete(existing._id)
  },
})

/**
 * One-off, for when enrolment was introduced: enrols every student in each course they have
 * already submitted (or saved answers for) an assessment in. Safe to run again: it skips
 * enrolments that exist. Run from the CLI, with dryRun first to see what it would do:
 * `npx convex run --prod enrolments:backfillFromAttempts '{"dryRun": true}'`
 */
export const backfillFromAttempts = internalMutation({
  args: { dryRun: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const [assessments, attempts, drafts, profiles, courses] = await Promise.all([
      ctx.db.query("assessments").collect(),
      ctx.db.query("assessmentAttempts").collect(),
      ctx.db.query("assessmentDrafts").collect(),
      ctx.db.query("userProfiles").collect(),
      ctx.db.query("courses").collect(),
    ])
    const courseOf = new Map(assessments.map((assessment) => [assessment._id as string, assessment.courseId]))
    const courseCode = new Map(courses.map((course) => [course._id as string, course.code]))
    const profileOf = new Map(profiles.map((profile) => [profile.userId, profile]))

    const wanted = new Map<string, { userId: string; courseId: Id<"courses"> }>()
    for (const work of [...attempts, ...drafts]) {
      const courseId = courseOf.get(work.assessmentId)
      if (!courseId || !courseCode.has(courseId)) continue
      if (profileOf.get(work.userId)?.role === "tutor") continue
      wanted.set(`${work.userId} ${courseId}`, { userId: work.userId, courseId })
    }

    const enrolled: { student: string; course: string }[] = []
    let alreadyEnrolled = 0
    const enrolledAt = new Date().toISOString()
    for (const { userId, courseId } of wanted.values()) {
      if (await findEnrolment(ctx, userId, courseId)) {
        alreadyEnrolled++
        continue
      }
      if (!args.dryRun) await ctx.db.insert("enrolments", { userId, courseId, enrolledAt })
      enrolled.push({ student: profileOf.get(userId)?.username ?? userId, course: courseCode.get(courseId) ?? courseId })
    }
    return { dryRun: Boolean(args.dryRun), enrolled, alreadyEnrolled }
  },
})
