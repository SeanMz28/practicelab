import { v } from "convex/values"
import { internalMutation, mutation } from "./_generated/server"
import type { Id } from "./_generated/dataModel"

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

export const seedIfEmpty = mutation({
  args: {
    courses: v.array(
      v.object({
        legacyId: v.string(),
        name: v.string(),
        code: v.string(),
        description: v.string(),
        color: v.string(),
      })
    ),
    notes: v.array(
      v.object({
        legacyCourseId: v.string(),
        title: v.string(),
        content: v.string(),
        createdAt: v.string(),
        updatedAt: v.string(),
      })
    ),
    assessments: v.array(
      v.object({
        legacyCourseId: v.string(),
        title: v.string(),
        description: v.string(),
        type: v.union(v.literal("quiz"), v.literal("assignment"), v.literal("test")),
        questions: v.array(questionValidator),
        timeLimit: v.optional(v.number()),
        dueDate: v.optional(v.string()),
        createdAt: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("courses").take(1)
    if (existing.length > 0) return { seeded: false }

    const courseIdMap = new Map<string, Id<"courses">>()
    for (const course of args.courses) {
      const { legacyId, ...rest } = course
      const id = await ctx.db.insert("courses", rest)
      courseIdMap.set(legacyId, id)
    }

    for (const note of args.notes) {
      const courseId = courseIdMap.get(note.legacyCourseId)
      if (!courseId) continue
      const { legacyCourseId: _l, ...rest } = note
      await ctx.db.insert("notes", { ...rest, courseId })
    }

    for (const assessment of args.assessments) {
      const courseId = courseIdMap.get(assessment.legacyCourseId)
      if (!courseId) continue
      const { legacyCourseId: _l, ...rest } = assessment
      await ctx.db.insert("assessments", { ...rest, courseId })
    }

    return { seeded: true, courses: args.courses.length }
  },
})

export const moveAssessment = mutation({
  args: {
    assessmentId: v.id("assessments"),
    newCourseId: v.id("courses"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.assessmentId, { courseId: args.newCourseId })
    return { moved: true }
  },
})

export const deleteCourseIfEmpty = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const assessments = await ctx.db
      .query("assessments")
      .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
      .collect()
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
      .collect()
    const resources = await ctx.db
      .query("resources")
      .withIndex("by_courseId", (q) => q.eq("courseId", args.courseId))
      .collect()
    if (assessments.length > 0 || notes.length > 0 || resources.length > 0) {
      return { deleted: false, reason: "course not empty" }
    }
    await ctx.db.delete(args.courseId)
    return { deleted: true }
  },
})

// Seeded items are matched by title, so renaming one in the seed data would otherwise insert a
// second copy. When nothing has the new title but an item still has one of its previous titles,
// the ensure* mutations rename that item in place and give it the seed's wording (an assessment's
// description, a note's content). Its id stays the same, so attempts and links keep working.
// Assessment questions are not touched: use replaceAssessmentQuestions for those.
function findByPreviousTitle<T extends { title: string }>(
  items: T[],
  previousTitles: string[] | undefined,
): T | undefined {
  if (!previousTitles?.length) return undefined
  return items.find((item) => previousTitles.includes(item.title))
}

export const ensureCourseWithAssessment = mutation({
  args: {
    course: v.object({
      name: v.string(),
      code: v.string(),
      description: v.string(),
      color: v.string(),
    }),
    assessment: v.object({
      title: v.string(),
      description: v.string(),
      type: v.union(v.literal("quiz"), v.literal("assignment"), v.literal("test")),
      questions: v.array(questionValidator),
      timeLimit: v.optional(v.number()),
      dueDate: v.optional(v.string()),
      hidden: v.optional(v.boolean()),
      createdAt: v.string(),
    }),
    // Titles this assessment was seeded under before (see findByPreviousTitle).
    previousTitles: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const allCourses = await ctx.db.query("courses").collect()
    let course = allCourses.find((c) => c.code === args.course.code)
    let courseId: Id<"courses">
    if (course) {
      courseId = course._id
    } else {
      courseId = await ctx.db.insert("courses", args.course)
    }

    const existingAssessments = await ctx.db
      .query("assessments")
      .withIndex("by_courseId", (q) => q.eq("courseId", courseId))
      .collect()
    const existing = existingAssessments.find((a) => a.title === args.assessment.title)
    if (existing) {
      // Upgrade the original Grade 4 demo quiz once, while leaving later tutor edits alone.
      const isOriginalGrade4Quiz =
        args.course.code === "MATH4" &&
        args.assessment.title === "Graphs and Data Handling" &&
        [
          "Read a bar graph and tally data, compare counts, and practise simple data handling. 10 questions, 12 marks.",
          "Practise pictographs, histographs, pie charts, tally tables, and line graphs. 15 questions, 15 marks.",
        ].includes(existing.description)

      if (isOriginalGrade4Quiz) {
        await ctx.db.patch(existing._id, {
          description: args.assessment.description,
          type: args.assessment.type,
          questions: args.assessment.questions,
          ...(args.assessment.timeLimit !== undefined && { timeLimit: args.assessment.timeLimit }),
          ...(args.assessment.dueDate !== undefined && { dueDate: args.assessment.dueDate }),
        })
        return { courseId, assessmentId: existing._id, created: false, updated: true }
      }

      return { courseId, assessmentId: existing._id, created: false }
    }

    const renamed = findByPreviousTitle(existingAssessments, args.previousTitles)
    if (renamed) {
      await ctx.db.patch(renamed._id, {
        title: args.assessment.title,
        description: args.assessment.description,
      })
      return { courseId, assessmentId: renamed._id, created: false, renamed: true }
    }

    const assessmentId = await ctx.db.insert("assessments", {
      ...args.assessment,
      courseId,
    })
    return { courseId, assessmentId, created: true }
  },
})

export const ensureCourseWithNote = mutation({
  args: {
    course: v.object({
      name: v.string(),
      code: v.string(),
      description: v.string(),
      color: v.string(),
    }),
    note: v.object({
      title: v.string(),
      content: v.string(),
      hidden: v.optional(v.boolean()),
      createdAt: v.string(),
      updatedAt: v.string(),
    }),
    // Titles this note was seeded under before (see findByPreviousTitle).
    previousTitles: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const allCourses = await ctx.db.query("courses").collect()
    const existingCourse = allCourses.find((course) => course.code === args.course.code)
    const courseId = existingCourse?._id ?? (await ctx.db.insert("courses", args.course))

    const existingNotes = await ctx.db
      .query("notes")
      .withIndex("by_courseId", (q) => q.eq("courseId", courseId))
      .collect()
    const existing = existingNotes.find((note) => note.title === args.note.title)
    if (existing) {
      return { courseId, noteId: existing._id, created: false }
    }

    const renamed = findByPreviousTitle(existingNotes, args.previousTitles)
    if (renamed) {
      await ctx.db.patch(renamed._id, {
        title: args.note.title,
        content: args.note.content,
        updatedAt: new Date().toISOString(),
      })
      return { courseId, noteId: renamed._id, created: false, renamed: true }
    }

    const noteId = await ctx.db.insert("notes", {
      ...args.note,
      courseId,
    })
    return { courseId, noteId, created: true }
  },
})

// Existing seeded assessments are otherwise left untouched. Use this from the CLI to push
// edited seed questions to a deployment, e.g. `npx convex run --prod seed:replaceAssessmentQuestions`.
export const replaceAssessmentQuestions = internalMutation({
  args: {
    courseCode: v.string(),
    title: v.string(),
    questions: v.array(questionValidator),
    description: v.optional(v.string()),
    timeLimit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const allCourses = await ctx.db.query("courses").collect()
    const course = allCourses.find((c) => c.code === args.courseCode)
    if (!course) throw new Error(`Course ${args.courseCode} not found`)

    const assessments = await ctx.db
      .query("assessments")
      .withIndex("by_courseId", (q) => q.eq("courseId", course._id))
      .collect()
    const assessment = assessments.find((a) => a.title === args.title)
    if (!assessment) throw new Error(`Assessment "${args.title}" not found in ${args.courseCode}`)

    await ctx.db.patch(assessment._id, {
      questions: args.questions,
      ...(args.description !== undefined && { description: args.description }),
      ...(args.timeLimit !== undefined && { timeLimit: args.timeLimit }),
    })
    return { assessmentId: assessment._id, questionCount: args.questions.length }
  },
})

// Seeding never changes an existing assessment's settings. Use this from the CLI to change the type,
// visibility or time limit of seeded assessments on a deployment; all items change or none do.
// timeLimit: null removes the time limit.
export const updateAssessmentSettings = internalMutation({
  args: {
    courseCode: v.string(),
    items: v.array(
      v.object({
        title: v.string(),
        type: v.optional(v.union(v.literal("quiz"), v.literal("assignment"), v.literal("test"))),
        hidden: v.optional(v.boolean()),
        timeLimit: v.optional(v.union(v.number(), v.null())),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const allCourses = await ctx.db.query("courses").collect()
    const course = allCourses.find((c) => c.code === args.courseCode)
    if (!course) throw new Error(`Course ${args.courseCode} not found`)

    const assessments = await ctx.db
      .query("assessments")
      .withIndex("by_courseId", (q) => q.eq("courseId", course._id))
      .collect()
    const updated = []
    for (const item of args.items) {
      const assessment = assessments.find((a) => a.title === item.title)
      if (!assessment) throw new Error(`Assessment "${item.title}" not found in ${args.courseCode}`)
      await ctx.db.patch(assessment._id, {
        ...(item.type !== undefined && { type: item.type }),
        ...(item.type !== undefined && item.type !== "quiz" && { leaderboardEnabled: false }),
        ...(item.hidden !== undefined && { hidden: item.hidden }),
        ...(item.timeLimit !== undefined && { timeLimit: item.timeLimit ?? undefined }),
      })
      updated.push({ id: assessment._id, title: item.title })
    }
    return updated
  },
})

// Seeding never overwrites an existing note either, so use this to push an edited seed note.
export const replaceNoteContent = internalMutation({
  args: {
    courseCode: v.string(),
    title: v.string(),
    content: v.string(),
    updatedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const allCourses = await ctx.db.query("courses").collect()
    const course = allCourses.find((c) => c.code === args.courseCode)
    if (!course) throw new Error(`Course ${args.courseCode} not found`)

    const notes = await ctx.db
      .query("notes")
      .withIndex("by_courseId", (q) => q.eq("courseId", course._id))
      .collect()
    const note = notes.find((n) => n.title === args.title)
    if (!note) throw new Error(`Note "${args.title}" not found in ${args.courseCode}`)

    await ctx.db.patch(note._id, { content: args.content, updatedAt: args.updatedAt })
    return { noteId: note._id, contentLength: args.content.length }
  },
})
