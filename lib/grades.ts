// Shared logic for the grades views: a student's own Grades page and a tutor looking at one
// student. Both turn the same inputs (assessments, attempts, saved drafts) into one row per
// assessment with a status, and into the summary numbers the charts and tiles show.

export interface GradeCourse {
  _id: string
  name: string
  code: string
  color: string
}

export interface GradeAssessment {
  _id: string
  courseId: string
  title: string
  type: "quiz" | "assignment" | "test"
  dueDate?: string
  questionCount: number
  createdAt: string
  locked?: boolean
  passwordLocked?: boolean
}

export interface GradeAttempt {
  _id: string
  assessmentId: string
  score: number | null
  status: "submitted" | "graded" | "pending"
  completedAt: string
  totalQuestions: number
}

export interface GradeDraft {
  assessmentId: string
  updatedAt: string
}

/** graded: marked. pending: submitted, waiting for the tutor. overdue: not submitted, past its due date. */
export type GradeStatus = "graded" | "pending" | "in-progress" | "not-started" | "overdue"

export interface GradeRow {
  assessment: GradeAssessment
  course: GradeCourse | undefined
  status: GradeStatus
  /** The most recent submission, whatever its state. */
  latest: GradeAttempt | undefined
  /** The score of the most recent marked submission. */
  score: number | null
  best: number | null
  attemptCount: number
  draftUpdatedAt: string | undefined
  /** Due time in ms, or null when there is no (valid) due date. */
  due: number | null
}

export const STATUS_ORDER: GradeStatus[] = ["graded", "pending", "in-progress", "overdue", "not-started"]

export const STATUS_LABEL: Record<GradeStatus, string> = {
  graded: "Marked",
  pending: "Waiting for marking",
  "in-progress": "In progress",
  overdue: "Past due",
  "not-started": "Not started",
}

export function isMarked(attempt: GradeAttempt) {
  return attempt.score !== null && attempt.status !== "pending"
}

function dueTime(dueDate: string | undefined) {
  const time = dueDate ? Date.parse(dueDate) : Number.NaN
  return Number.isFinite(time) ? time : null
}

const byNewest = (a: GradeAttempt, b: GradeAttempt) => Date.parse(b.completedAt) - Date.parse(a.completedAt)

export function buildGradeRows(
  assessments: GradeAssessment[],
  courses: GradeCourse[],
  attempts: GradeAttempt[],
  drafts: GradeDraft[],
  now: number,
): GradeRow[] {
  const courseById = new Map(courses.map((course) => [course._id, course]))
  const courseOrder = new Map(courses.map((course, index) => [course._id, index]))
  const attemptsByAssessment = new Map<string, GradeAttempt[]>()
  for (const attempt of attempts) {
    const list = attemptsByAssessment.get(attempt.assessmentId) ?? []
    list.push(attempt)
    attemptsByAssessment.set(attempt.assessmentId, list)
  }
  const draftByAssessment = new Map(drafts.map((draft) => [draft.assessmentId, draft]))

  const rows = assessments.map((assessment): GradeRow => {
    const own = (attemptsByAssessment.get(assessment._id) ?? []).sort(byNewest)
    const marked = own.filter(isMarked)
    const latest = own[0]
    const draft = draftByAssessment.get(assessment._id)
    const due = dueTime(assessment.dueDate)

    let status: GradeStatus
    if (latest) status = isMarked(latest) ? "graded" : "pending"
    else if (draft) status = "in-progress"
    else if (due !== null && due < now) status = "overdue"
    else status = "not-started"

    return {
      assessment,
      course: courseById.get(assessment.courseId),
      status,
      latest,
      score: marked[0]?.score ?? null,
      best: marked.length > 0 ? Math.max(...marked.map((attempt) => attempt.score ?? 0)) : null,
      attemptCount: own.length,
      draftUpdatedAt: draft?.updatedAt,
      due,
    }
  })

  // Course order as given, then the order the assessments were made in (Part 1, Part 2, …).
  return rows.sort(
    (a, b) =>
      (courseOrder.get(a.assessment.courseId) ?? 99) - (courseOrder.get(b.assessment.courseId) ?? 99) ||
      Date.parse(a.assessment.createdAt) - Date.parse(b.assessment.createdAt) ||
      a.assessment.title.localeCompare(b.assessment.title, undefined, { numeric: true }),
  )
}

export function average(scores: number[]) {
  return scores.length > 0 ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null
}

export interface GradeSummary {
  total: number
  counts: Record<GradeStatus, number>
  submitted: number
  /** Average of every marked attempt. */
  average: number | null
  markedAttempts: GradeAttempt[]
  perfect: number
  dueSoon: GradeRow[]
}

const WEEK = 7 * 24 * 60 * 60 * 1000

export function summarize(rows: GradeRow[], attempts: GradeAttempt[], now: number): GradeSummary {
  const ids = new Set(rows.map((row) => row.assessment._id))
  const markedAttempts = attempts
    .filter((attempt) => ids.has(attempt.assessmentId) && isMarked(attempt))
    .sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt))
  const counts = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0])) as Record<GradeStatus, number>
  for (const row of rows) counts[row.status]++

  return {
    total: rows.length,
    counts,
    submitted: counts.graded + counts.pending,
    average: average(markedAttempts.map((attempt) => attempt.score ?? 0)),
    markedAttempts,
    perfect: markedAttempts.filter((attempt) => attempt.score === 100).length,
    dueSoon: rows
      .filter(
        (row) =>
          (row.status === "not-started" || row.status === "in-progress") &&
          row.due !== null &&
          row.due >= now &&
          row.due - now <= WEEK,
      )
      .sort((a, b) => (a.due ?? 0) - (b.due ?? 0)),
  }
}

export function shortDate(value: string | number) {
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short" })
}

export function dueLabel(due: number, now: number) {
  const date = new Date(due)
  const sameYear = date.getFullYear() === new Date(now).getFullYear()
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  })
}

/**
 * The assessments a tutor should see in a student's grades: what students can be given (not
 * hidden, in a course that is neither hidden nor locked), plus anything in `keep`, such as
 * assessments the student already submitted or started.
 */
export function assignableAssessments<A extends GradeAssessment & { hidden?: boolean }>(
  assessments: A[],
  courses: (GradeCourse & { hidden?: boolean; locked?: boolean })[],
  keep: Set<string> = new Set(),
): A[] {
  const open = new Set(courses.filter((course) => !course.hidden && !course.locked).map((course) => course._id))
  return assessments.filter(
    (assessment) => keep.has(assessment._id) || (!assessment.hidden && open.has(assessment.courseId)),
  )
}
