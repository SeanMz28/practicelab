import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

const dataDisplay = v.object({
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

const question = v.object({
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
  dataDisplay: v.optional(dataDisplay),
})

const fileSubmission = v.object({
  fileName: v.string(),
  fileType: v.string(),
  fileSize: v.number(),
  storageId: v.id("_storage"),
  uploadedAt: v.string(),
})

const answer = v.object({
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
  value: v.union(v.number(), v.string(), v.array(v.string()), v.array(v.number()), fileSubmission),
  isCorrect: v.optional(v.boolean()),
  pointsAwarded: v.optional(v.number()),
  feedback: v.optional(v.string()),
})

export default defineSchema({
  userProfiles: defineTable({
    userId: v.string(),
    role: v.union(v.literal("student"), v.literal("tutor")),
    username: v.optional(v.string()),
    usernameNormalized: v.optional(v.string()),
  })
    .index("by_userId", ["userId"])
    .index("by_usernameNormalized", ["usernameNormalized"]),

  courses: defineTable({
    name: v.string(),
    code: v.string(),
    description: v.string(),
    color: v.string(),
    locked: v.optional(v.boolean()),
    hidden: v.optional(v.boolean()),
  }),

  // A student enrolled in a course by a tutor. Students can only open, and take assessments in,
  // courses they are enrolled in (tutors open everything). enrolledBy is the tutor's user id;
  // it is missing for enrolments made by enrolments:backfillFromAttempts.
  enrolments: defineTable({
    userId: v.string(),
    courseId: v.id("courses"),
    enrolledAt: v.string(),
    enrolledBy: v.optional(v.string()),
  })
    .index("by_userId", ["userId"])
    .index("by_courseId", ["courseId"])
    .index("by_user_course", ["userId", "courseId"]),

  notes: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    content: v.string(),
    locked: v.optional(v.boolean()),
    // Hidden notes are left out of every student view and their links are blocked.
    hidden: v.optional(v.boolean()),
    createdAt: v.string(),
    updatedAt: v.string(),
  }).index("by_courseId", ["courseId"]),

  assessments: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    description: v.string(),
    type: v.union(v.literal("quiz"), v.literal("assignment"), v.literal("test")),
    questions: v.array(question),
    timeLimit: v.optional(v.number()),
    dueDate: v.optional(v.string()),
    leaderboardEnabled: v.optional(v.boolean()),
    locked: v.optional(v.boolean()),
    // Hidden assessments are left out of every student view and their links are blocked.
    hidden: v.optional(v.boolean()),
    createdAt: v.string(),
  }).index("by_courseId", ["courseId"]),

  assessmentAttempts: defineTable({
    assessmentId: v.id("assessments"),
    userId: v.string(),
    answers: v.array(answer),
    score: v.union(v.number(), v.null()),
    totalQuestions: v.number(),
    startedAt: v.string(),
    completedAt: v.string(),
    gradedAt: v.optional(v.string()),
    gradedBy: v.optional(v.string()),
    status: v.union(v.literal("submitted"), v.literal("graded"), v.literal("pending")),
  })
    .index("by_userId", ["userId"])
    .index("by_assessmentId", ["assessmentId"])
    .index("by_assessment_user", ["assessmentId", "userId"])
    .index("by_status", ["status"]),

  // Unfinished answers to an assignment, so a student can leave and come back. Deleted when the
  // student submits, or submitted for them at the due date (attempts.submitDueDrafts).
  assessmentDrafts: defineTable({
    assessmentId: v.id("assessments"),
    userId: v.string(),
    answers: v.array(answer),
    startedAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_assessment_user", ["assessmentId", "userId"])
    .index("by_assessmentId", ["assessmentId"])
    .index("by_userId", ["userId"]),

  // A student opening a note or assessment page: one row per student and item, written by
  // views.record. Tutors (student view included) are never recorded.
  contentViews: defineTable({
    userId: v.string(),
    courseId: v.id("courses"),
    itemType: v.union(v.literal("note"), v.literal("assessment")),
    itemId: v.string(),
    firstViewedAt: v.string(),
    lastViewedAt: v.string(),
    viewCount: v.number(),
  })
    .index("by_user_item", ["userId", "itemType", "itemId"])
    .index("by_item", ["itemType", "itemId"])
    .index("by_courseId", ["courseId"]),

  accessCredentials: defineTable({
    resourceType: v.union(
      v.literal("course"),
      v.literal("assessment"),
      v.literal("note"),
      v.literal("resource"),
    ),
    resourceId: v.string(),
    passwordHash: v.string(),
  }).index("by_resource", ["resourceType", "resourceId"]),

  accessGrants: defineTable({
    userId: v.string(),
    resourceType: v.union(
      v.literal("course"),
      v.literal("assessment"),
      v.literal("note"),
      v.literal("resource"),
    ),
    resourceId: v.string(),
    credentialId: v.id("accessCredentials"),
    grantedAt: v.string(),
  })
    .index("by_user_resource", ["userId", "resourceType", "resourceId"])
    .index("by_resource", ["resourceType", "resourceId"]),

  resources: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    description: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    fileSize: v.number(),
    storageId: v.id("_storage"),
    locked: v.optional(v.boolean()),
    uploadedAt: v.string(),
  })
    .index("by_courseId", ["courseId"])
    .index("by_storageId", ["storageId"]),
})
