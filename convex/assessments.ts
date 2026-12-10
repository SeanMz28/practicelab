import { v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { isTutor, requireTutor } from "./users"
import { scheduleDueSubmission } from "./attempts"
import {
  canAccessAssessment,
  canAccessCourse,
  configureResourcePassword,
  getResourceAccessStatus,
  isResourcePasswordProtected,
  removeResourceAccess,
} from "./access"
import { removeItemViews } from "./views"

const dataDisplayValidator = v.object({
  type: v.union(
    v.literal("pictograph"),
    v.literal("histograph"),
    v.literal("pie-chart"),
    v.literal("tally-table"),
    v.literal("line-graph"),
  ),
  title: v.string(),
  labels: v.array(v.string()),
  values: v.array(v.number()),
  symbol: v.optional(v.string()),
  keyValue: v.optional(v.number()),
  unit: v.optional(v.string()),
})

const questionValidator = v.object({
  id: v.string(),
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
  question: v.string(),
  points: v.number(),
  options: v.optional(v.array(v.string())),
  correctAnswer: v.optional(v.number()),
  correctOptions: v.optional(v.array(v.number())),
  matchPrompts: v.optional(v.array(v.string())),
  correctMatches: v.optional(v.array(v.number())),
  correctText: v.optional(v.string()),
  correctAnswers: v.optional(v.array(v.string())),
  orderedListHint: v.optional(v.string()),
  answerLayout: v.optional(v.union(v.literal("paired"), v.literal("reorderable"))),
  explanation: v.optional(v.string()),
  acceptedFileTypes: v.optional(v.array(v.string())),
  dataDisplay: v.optional(dataDisplayValidator),
})

async function assessmentAccessState(
  ctx: Parameters<typeof isResourcePasswordProtected>[0],
  assessment: { _id: string; locked?: boolean },
) {
  const access = await getResourceAccessStatus(ctx, "assessment", assessment._id)
  return {
    locked: assessment.locked ?? false,
    passwordProtected: access.passwordProtected,
    passwordLocked: !access.unlocked,
  }
}

// Student-facing lists leave hidden assessments out for everyone, tutors included, so a tutor's
// student view matches what students see. Tutor pages use listForTutor / listByCourse instead.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const assessments = await ctx.db.query("assessments").collect()
    const visibleAssessments = []
    for (const assessment of assessments) {
      if (assessment.hidden) continue
      if (await canAccessCourse(ctx, assessment.courseId)) visibleAssessments.push(assessment)
    }
    return Promise.all(
      visibleAssessments.map(async ({ questions, ...assessment }) => ({
        ...assessment,
        questionCount: questions.length,
        ...(await assessmentAccessState(ctx, assessment)),
      })),
    )
  },
})

export const listForTutor = query({
  args: {},
  handler: async (ctx) => {
    await requireTutor(ctx)
    const assessments = await ctx.db.query("assessments").collect()
    return Promise.all(
      assessments.map(async ({ questions, ...assessment }) => ({
        ...assessment,
        questionCount: questions.length,
        ...(await assessmentAccessState(ctx, assessment)),
      })),
    )
  },
})

export const listByCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    const assessments = await ctx.db
      .query("assessments")
      .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
      .collect()
    return Promise.all(
      assessments.map(async (assessment) => ({
        ...assessment,
        passwordProtected: await isResourcePasswordProtected(
          ctx,
          "assessment",
          assessment._id,
        ),
      })),
    )
  },
})

export const listSummariesByCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    if (!(await canAccessCourse(ctx, args.courseId))) return []
    const assessments = (
      await ctx.db
        .query("assessments")
        .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
        .collect()
    ).filter((assessment) => !assessment.hidden)
    return Promise.all(
      assessments.map(async ({ questions, ...assessment }) => ({
        ...assessment,
        questionCount: questions.length,
        ...(await assessmentAccessState(ctx, assessment)),
      })),
    )
  },
})

export const getMetadata = query({
  args: { id: v.id("assessments") },
  handler: async (ctx, args) => {
    const assessment = await ctx.db.get(args.id)
    if (!assessment || !(await canAccessCourse(ctx, assessment.courseId))) return null
    if (assessment.hidden && !(await isTutor(ctx))) return null
    const { questions, ...metadata } = assessment
    return {
      ...metadata,
      questionCount: questions.length,
      locked: assessment.locked ?? false,
      passwordProtected: await isResourcePasswordProtected(ctx, "assessment", args.id),
    }
  },
})

export const get = query({
  args: { id: v.id("assessments") },
  handler: async (ctx, args) => {
    if (!(await canAccessAssessment(ctx, args.id))) return null
    return ctx.db.get(args.id)
  },
})

export const create = mutation({
  args: {
    courseId: v.id("courses"),
    title: v.string(),
    description: v.string(),
    type: v.union(v.literal("quiz"), v.literal("assignment"), v.literal("test")),
    questions: v.array(questionValidator),
    timeLimit: v.optional(v.number()),
    dueDate: v.optional(v.string()),
    leaderboardEnabled: v.boolean(),
    locked: v.boolean(),
    hidden: v.optional(v.boolean()),
    password: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    const { password, ...assessment } = args
    const id = await ctx.db.insert("assessments", {
      ...assessment,
      leaderboardEnabled: assessment.type === "quiz" && assessment.leaderboardEnabled,
      createdAt: new Date().toISOString(),
    })
    await configureResourcePassword(ctx, "assessment", id, password, false)
    const created = await ctx.db.get(id)
    if (created) await scheduleDueSubmission(ctx, created)
    return id
  },
})

export const update = mutation({
  args: {
    id: v.id("assessments"),
    title: v.string(),
    description: v.string(),
    type: v.union(v.literal("quiz"), v.literal("assignment"), v.literal("test")),
    questions: v.array(questionValidator),
    timeLimit: v.optional(v.number()),
    dueDate: v.optional(v.string()),
    leaderboardEnabled: v.boolean(),
    locked: v.boolean(),
    hidden: v.optional(v.boolean()),
    password: v.optional(v.string()),
    removePassword: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    const { id, password, removePassword, hidden, ...rest } = args
    const before = await ctx.db.get(id)
    await ctx.db.patch(id, {
      ...rest,
      // Only change visibility when the form says so; an undefined value would unhide it.
      ...(hidden !== undefined && { hidden }),
      leaderboardEnabled: rest.type === "quiz" && rest.leaderboardEnabled,
    })
    await configureResourcePassword(ctx, "assessment", id, password, removePassword)
    // A new or changed due date needs its own auto-submit job; the old job sees the change and stops.
    const after = await ctx.db.get(id)
    if (after && (after.dueDate !== before?.dueDate || after.type !== before?.type)) {
      await scheduleDueSubmission(ctx, after)
    }
  },
})

export const remove = mutation({
  args: { id: v.id("assessments") },
  handler: async (ctx, args) => {
    await requireTutor(ctx)
    await removeResourceAccess(ctx, "assessment", args.id)
    await removeItemViews(ctx, "assessment", args.id)
    const drafts = await ctx.db
      .query("assessmentDrafts")
      .withIndex("by_assessmentId", (q) => q.eq("assessmentId", args.id))
      .collect()
    for (const draft of drafts) await ctx.db.delete(draft._id)
    await ctx.db.delete(args.id)
  },
})
