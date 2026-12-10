import { v, type Infer } from "convex/values"
import { internalMutation, mutation, query } from "./_generated/server"
import type { MutationCtx, QueryCtx } from "./_generated/server"
import { internal } from "./_generated/api"
import type { Doc, Id } from "./_generated/dataModel"
import { authComponent } from "./auth"
import { requireTutor } from "./users"
import { canAccessAssessment } from "./access"

const fileSubmissionValidator = v.object({
  fileName: v.string(),
  fileType: v.string(),
  fileSize: v.number(),
  storageId: v.id("_storage"),
  uploadedAt: v.string(),
})

const answerValidator = v.object({
  questionId: v.string(),
  type: v.union(
    v.literal("multiple-choice"),
    v.literal("text"),
    v.literal("file"),
    v.literal("ordered-list"),
    v.literal("memory-verse"),
    v.literal("spelling"),
    v.literal("multi-select"),
    v.literal("matching"),
  ),
  value: v.union(v.number(), v.string(), v.array(v.string()), v.array(v.number()), fileSubmissionValidator),
  isCorrect: v.optional(v.boolean()),
  pointsAwarded: v.optional(v.number()),
  feedback: v.optional(v.string()),
})

function normalizeAssessmentText(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    // A dash separates words ("one another—and"), so it must not join them when removed.
    .replace(/\p{Pd}/gu, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
}

function normalizeSpellingAnswer(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/\s+/g, " ")
    .trim()
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireTutor(ctx)
    return ctx.db.query("assessmentAttempts").collect()
  },
})

/** One student's attempts, for a tutor looking at that student's grades. */
export const listForStudent = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    return ctx.db
      .query("assessmentAttempts")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect()
  },
})

export const listForCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return []
    const attempts = await ctx.db
      .query("assessmentAttempts")
      .withIndex("by_userId", (q) => q.eq("userId", authUser._id))
      .collect()
    const visibleAttempts = []
    for (const attempt of attempts) {
      if (await canAccessAssessment(ctx, attempt.assessmentId)) visibleAttempts.push(attempt)
    }
    return visibleAttempts
  },
})

export const listByStatus = query({
  args: {
    status: v.union(v.literal("submitted"), v.literal("graded"), v.literal("pending")),
  },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    return ctx.db
      .query("assessmentAttempts")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect()
  },
})

export const get = query({
  args: { id: v.id("assessmentAttempts") },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return null
    const attempt = await ctx.db.get(args.id)
    if (!attempt) return null
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", authUser._id))
      .unique()
    if (profile?.role === "tutor") return attempt
    if (attempt.userId !== authUser._id) return null
    return (await canAccessAssessment(ctx, attempt.assessmentId)) ? attempt : null
  },
})

type SubmittedAnswer = Infer<typeof answerValidator>

// Grades a set of answers against the assessment and records the attempt. Used when a student
// submits and when unfinished assignment answers are submitted at the due date.
async function insertGradedAttempt(
  ctx: MutationCtx,
  assessment: Doc<"assessments">,
  userId: string,
  submittedAnswers: SubmittedAnswer[],
  startedAt: string,
) {
    const answers = assessment.questions.map((question) => {
      const submitted = submittedAnswers.find((answer) => answer.questionId === question.id)
      if (question.type === "multiple-choice") {
        const numericValue =
          submitted?.type === "multiple-choice" && typeof submitted.value === "number"
            ? submitted.value
            : -1
        const isCorrect = numericValue === question.correctAnswer
        return {
          questionId: question.id,
          type: question.type,
          value: numericValue,
          isCorrect,
          pointsAwarded: isCorrect ? question.points : 0,
        }
      }
      if (question.type === "memory-verse") {
        const value =
          submitted?.type === "memory-verse" && typeof submitted.value === "string"
            ? submitted.value
            : ""
        const expected = normalizeAssessmentText(question.correctText ?? "")
        const isCorrect = expected.length > 0 && normalizeAssessmentText(value) === expected
        return {
          questionId: question.id,
          type: question.type,
          value,
          isCorrect,
          pointsAwarded: isCorrect ? question.points : 0,
        }
      }
      if (question.type === "spelling") {
        const value =
          submitted?.type === "spelling" && typeof submitted.value === "string"
            ? submitted.value
            : ""
        const expectedAnswers = question.correctAnswers ?? []
        const normalizedValue = normalizeSpellingAnswer(value)
        const isCorrect =
          normalizedValue.length > 0 &&
          expectedAnswers.some(
            (answer) => normalizeSpellingAnswer(answer) === normalizedValue,
          )
        return {
          questionId: question.id,
          type: question.type,
          value,
          isCorrect,
          pointsAwarded: isCorrect ? question.points : 0,
        }
      }
      if (question.type === "multi-select") {
        const expected = question.correctOptions ?? []
        const optionCount = question.options?.length ?? 0
        const submittedValues =
          submitted?.type === "multi-select" && Array.isArray(submitted.value)
            ? submitted.value
            : []
        const value = [
          ...new Set(
            submittedValues.filter(
              (item): item is number =>
                typeof item === "number" && Number.isInteger(item) && item >= 0 && item < optionCount,
            ),
          ),
        ].slice(0, expected.length)
        const correctCount = value.filter((item) => expected.includes(item)).length
        const isCorrect = expected.length > 0 && correctCount === expected.length
        return {
          questionId: question.id,
          type: question.type,
          value,
          isCorrect,
          pointsAwarded:
            expected.length === 0
              ? 0
              : Math.round((correctCount / expected.length) * question.points * 100) / 100,
        }
      }
      if (question.type === "matching") {
        const expected = question.correctMatches ?? []
        const optionCount = question.options?.length ?? 0
        const submittedValues =
          submitted?.type === "matching" && Array.isArray(submitted.value) ? submitted.value : []
        const value = expected.map((_, index) => {
          const item = submittedValues[index]
          return typeof item === "number" && Number.isInteger(item) && item >= 0 && item < optionCount
            ? item
            : -1
        })
        const correctCount = value.filter((item, index) => item === expected[index]).length
        const isCorrect = expected.length > 0 && correctCount === expected.length
        return {
          questionId: question.id,
          type: question.type,
          value,
          isCorrect,
          pointsAwarded:
            expected.length === 0
              ? 0
              : Math.round((correctCount / expected.length) * question.points * 100) / 100,
        }
      }
      if (question.type === "ordered-list") {
        const value =
          submitted?.type === "ordered-list" && Array.isArray(submitted.value)
            ? submitted.value.filter((item): item is string => typeof item === "string")
            : []
        const expected = question.correctAnswers ?? []
        const unmatchedPairedAnswers = expected.map(normalizeAssessmentText)
        const correctCount = question.answerLayout === "paired"
          ? value.reduce((count, answer) => {
              const normalizedAnswer = normalizeAssessmentText(answer)
              const matchingIndex = unmatchedPairedAnswers.indexOf(normalizedAnswer)
              if (!normalizedAnswer || matchingIndex === -1) return count
              unmatchedPairedAnswers.splice(matchingIndex, 1)
              return count + 1
            }, 0)
          : expected.reduce(
              (count, answer, index) =>
                normalizeAssessmentText(value[index] ?? "") === normalizeAssessmentText(answer)
                  ? count + 1
                  : count,
              0,
            )
        const isCorrect = expected.length > 0 && correctCount === expected.length
        return {
          questionId: question.id,
          type: question.type,
          value,
          isCorrect,
          pointsAwarded:
            expected.length === 0
              ? 0
              : Math.round((correctCount / expected.length) * question.points * 100) / 100,
        }
      }
      if (question.type === "text") {
        return {
          questionId: question.id,
          type: question.type,
          value:
            submitted?.type === "text" && typeof submitted.value === "string"
              ? submitted.value
              : "",
        }
      }
      return {
        questionId: question.id,
        type: question.type,
        value:
          submitted?.type === "file" &&
          typeof submitted.value === "object" &&
          submitted.value !== null &&
          !Array.isArray(submitted.value) &&
          "storageId" in submitted.value
            ? submitted.value
            : "",
      }
    })

    const hasManualGrading = assessment.questions.some(
      (question) => question.type === "text" || question.type === "file",
    )
    const totalPoints = assessment.questions.reduce((sum, question) => sum + question.points, 0)
    const earnedPoints = answers.reduce(
      (sum, answer) => sum + ("pointsAwarded" in answer ? (answer.pointsAwarded ?? 0) : 0),
      0,
    )

    return ctx.db.insert("assessmentAttempts", {
      assessmentId: assessment._id,
      answers,
      userId,
      score: hasManualGrading
        ? null
        : Math.round((earnedPoints / Math.max(totalPoints, 1)) * 100),
      totalQuestions: assessment.questions.length,
      startedAt,
      completedAt: new Date().toISOString(),
      status: hasManualGrading ? "pending" : "graded",
    })
}

function draftQuery(ctx: QueryCtx | MutationCtx, assessmentId: Id<"assessments">, userId: string) {
  return ctx.db
    .query("assessmentDrafts")
    .withIndex("by_assessment_user", (q) => q.eq("assessmentId", assessmentId).eq("userId", userId))
}

async function findAttemptForSitting(
  ctx: QueryCtx | MutationCtx,
  assessmentId: Id<"assessments">,
  userId: string,
  startedAt: string,
) {
  const attempts = await ctx.db
    .query("assessmentAttempts")
    .withIndex("by_assessment_user", (q) => q.eq("assessmentId", assessmentId).eq("userId", userId))
    .collect()
  return attempts.find((attempt) => attempt.startedAt === startedAt) ?? null
}

/** The due date as a timestamp, or null when there is none. Due dates are stored in UTC (ISO). */
export function dueTime(assessment: Pick<Doc<"assessments">, "dueDate">) {
  const time = assessment.dueDate ? Date.parse(assessment.dueDate) : Number.NaN
  return Number.isFinite(time) ? time : null
}

/** Schedules submitDueDrafts for the assignment's due date (now, if it has passed). */
export async function scheduleDueSubmission(ctx: MutationCtx, assessment: Doc<"assessments">) {
  const due = dueTime(assessment)
  if (assessment.type !== "assignment" || due === null) return
  await ctx.scheduler.runAt(Math.max(due, Date.now()), internal.attempts.submitDueDrafts, {
    assessmentId: assessment._id,
  })
}

export const submit = mutation({
  args: {
    assessmentId: v.id("assessments"),
    answers: v.array(answerValidator),
    startedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.getAuthUser(ctx)
    if (!authUser) throw new Error("Not authenticated")
    if (!(await canAccessAssessment(ctx, args.assessmentId))) {
      throw new Error("Unlock this assessment before submitting")
    }
    const assessment = await ctx.db.get(args.assessmentId)
    if (!assessment) throw new Error("Assessment not found")

    const draft = await draftQuery(ctx, args.assessmentId, authUser._id).unique()
    if (draft) await ctx.db.delete(draft._id)

    // One attempt per sitting. A repeat (a double click, or the page submitting at the due date
    // just after the server already did) returns the attempt that was recorded.
    const existing = await findAttemptForSitting(ctx, args.assessmentId, authUser._id, args.startedAt)
    if (existing) return existing._id

    return insertGradedAttempt(ctx, assessment, authUser._id, args.answers, args.startedAt)
  },
})

// Unfinished assignment answers, so a student can leave and come back (on any device).
export const getDraft = query({
  args: { assessmentId: v.id("assessments") },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return null
    return draftQuery(ctx, args.assessmentId, authUser._id).unique()
  },
})

/** The assessments the current user has unfinished answers for. */
export const listMyDrafts = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return []
    const drafts = await ctx.db
      .query("assessmentDrafts")
      .withIndex("by_userId", (q) => q.eq("userId", authUser._id))
      .collect()
    return drafts.map((draft) => ({ assessmentId: draft.assessmentId, updatedAt: draft.updatedAt }))
  },
})

/** Unfinished assignments, for tutors: every student's, or one student's when userId is given. */
export const listDraftsForTutor = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    const drafts = args.userId
      ? await ctx.db
          .query("assessmentDrafts")
          .withIndex("by_userId", (q) => q.eq("userId", args.userId!))
          .collect()
      : await ctx.db.query("assessmentDrafts").collect()
    return drafts.map((draft) => ({
      assessmentId: draft.assessmentId,
      userId: draft.userId,
      updatedAt: draft.updatedAt,
    }))
  },
})

export const saveDraft = mutation({
  args: {
    assessmentId: v.id("assessments"),
    answers: v.array(answerValidator),
    startedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.getAuthUser(ctx)
    if (!authUser) throw new Error("Not authenticated")
    if (!(await canAccessAssessment(ctx, args.assessmentId))) {
      throw new Error("Unlock this assignment before saving")
    }
    const assessment = await ctx.db.get(args.assessmentId)
    if (!assessment || assessment.type !== "assignment") {
      throw new Error("Only assignments can be saved and finished later")
    }
    const due = dueTime(assessment)
    if (due !== null && Date.now() >= due) return { saved: false as const, reason: "past-due" as const }
    // This sitting was already submitted; a late autosave must not start a new draft.
    if (await findAttemptForSitting(ctx, args.assessmentId, authUser._id, args.startedAt)) {
      return { saved: false as const, reason: "submitted" as const }
    }

    const updatedAt = new Date().toISOString()
    const existing = await draftQuery(ctx, args.assessmentId, authUser._id).unique()
    if (existing) {
      await ctx.db.patch(existing._id, { answers: args.answers, updatedAt })
    } else {
      await ctx.db.insert("assessmentDrafts", {
        assessmentId: args.assessmentId,
        userId: authUser._id,
        answers: args.answers,
        startedAt: args.startedAt,
        updatedAt,
      })
      await scheduleDueSubmission(ctx, assessment)
    }
    return { saved: true as const, updatedAt }
  },
})

/**
 * Runs at an assignment's due date and submits everyone's unfinished answers. A job can be left
 * over from an earlier due date, so it checks the current one: if the due date was removed or
 * moved later it does nothing (the job scheduled for the new date takes over).
 */
export const submitDueDrafts = internalMutation({
  args: { assessmentId: v.id("assessments") },
  handler: async (ctx, args) => {
    const assessment = await ctx.db.get(args.assessmentId)
    if (!assessment || assessment.type !== "assignment") return { submitted: 0 }
    const due = dueTime(assessment)
    if (due === null || Date.now() + 1000 < due) return { submitted: 0 }

    const drafts = await ctx.db
      .query("assessmentDrafts")
      .withIndex("by_assessmentId", (q) => q.eq("assessmentId", args.assessmentId))
      .collect()
    for (const draft of drafts) {
      await ctx.db.delete(draft._id)
      if (await findAttemptForSitting(ctx, assessment._id, draft.userId, draft.startedAt)) continue
      await insertGradedAttempt(ctx, assessment, draft.userId, draft.answers, draft.startedAt)
    }
    return { submitted: drafts.length }
  },
})

export const leaderboard = query({
  args: {
    assessmentId: v.id("assessments"),
    mode: v.union(v.literal("latest"), v.literal("first")),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx)
    if (!authUser) return []
    const assessment = await ctx.db.get(args.assessmentId)
    if (
      !assessment ||
      assessment.type !== "quiz" ||
      !assessment.leaderboardEnabled ||
      !(await canAccessAssessment(ctx, args.assessmentId))
    ) {
      return []
    }

    const attempts = await ctx.db
      .query("assessmentAttempts")
      .withIndex("by_assessmentId", (q) => q.eq("assessmentId", args.assessmentId))
      .collect()
    const byUser = new Map<string, (typeof attempts)[number][]>()
    for (const attempt of attempts) {
      const existing = byUser.get(attempt.userId) ?? []
      existing.push(attempt)
      byUser.set(attempt.userId, existing)
    }

    const selected = Array.from(byUser.entries()).map(([userId, userAttempts]) => {
      const chronological = userAttempts.sort((a, b) => a._creationTime - b._creationTime)
      return {
        userId,
        attempt: args.mode === "first" ? chronological[0] : chronological.at(-1)!,
        attemptNumber: args.mode === "first" ? 1 : chronological.length,
      }
    })
    const enriched = await Promise.all(
      selected.map(async ({ userId, attempt, attemptNumber }) => {
        const [user, profile] = await Promise.all([
          authComponent.getAnyUserById(ctx, userId),
          ctx.db
            .query("userProfiles")
            .withIndex("by_userId", (q) => q.eq("userId", userId))
            .unique(),
        ])
        return {
          name: profile?.username || user?.name || "Student",
          score: attempt.score,
          status: attempt.status,
          completedAt: attempt.completedAt,
          attemptNumber,
          isCurrentUser: userId === authUser._id,
        }
      }),
    )

    enriched.sort((a, b) => {
      if (a.score === null && b.score === null) return a.completedAt.localeCompare(b.completedAt)
      if (a.score === null) return 1
      if (b.score === null) return -1
      return b.score - a.score || a.completedAt.localeCompare(b.completedAt)
    })

    let previousScore: number | null | undefined
    let previousRank = 0
    return enriched.map((entry, index) => {
      const rank = entry.score !== null && entry.score === previousScore ? previousRank : index + 1
      previousScore = entry.score
      previousRank = rank
      return { ...entry, rank }
    })
  },
})

export const grade = mutation({
  args: {
    id: v.id("assessmentAttempts"),
    answers: v.array(answerValidator),
    score: v.number(),
  },
  handler: async (ctx, args) => {
    const authUser = await requireTutor(ctx)
    await ctx.db.patch(args.id, {
      answers: args.answers,
      score: args.score,
      status: "graded",
      gradedAt: new Date().toISOString(),
      gradedBy: authUser._id,
    })
  },
})

// Removes an attempt (e.g. a test run) and any files it uploaded. Run from the CLI:
// `npx convex run --prod attempts:remove '{"id": "<attempt id>"}'`.
export const remove = internalMutation({
  args: { id: v.id("assessmentAttempts") },
  handler: async (ctx, args) => {
    const attempt = await ctx.db.get(args.id)
    if (!attempt) throw new Error("Attempt not found")
    for (const answer of attempt.answers) {
      const value = answer.value
      if (typeof value === "object" && !Array.isArray(value)) await ctx.storage.delete(value.storageId)
    }
    await ctx.db.delete(args.id)
    return { removed: args.id }
  },
})
