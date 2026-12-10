"use client"

import Link from "next/link"
import { useMemo, useState, type ReactNode } from "react"
import {
  CalendarClock,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  ListChecks,
  LockKeyhole,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StatTile } from "@/components/grades/stat-tile"
import { cn } from "@/lib/utils"
import {
  average,
  buildGradeRows,
  dueLabel,
  isMarked,
  shortDate,
  summarize,
  type GradeAssessment,
  type GradeAttempt,
  type GradeCourse,
  type GradeDraft,
  type GradeRow,
  type GradeStatus,
} from "@/lib/grades"
import { ScoreTrendChart } from "@/components/grades/score-trend-chart"
import { StatusBreakdown } from "@/components/grades/status-breakdown"
import { AverageBars } from "@/components/grades/average-bars"
import { ScoreBadge, StatusPill } from "@/components/grades/grade-badges"

type StatusFilter = "all" | "graded" | "pending" | "in-progress" | "todo"

const STATUS_FILTERS: { value: StatusFilter; label: string; matches: (status: GradeStatus) => boolean }[] = [
  { value: "all", label: "All", matches: () => true },
  { value: "graded", label: "Marked", matches: (status) => status === "graded" },
  { value: "pending", label: "Waiting", matches: (status) => status === "pending" },
  { value: "in-progress", label: "In progress", matches: (status) => status === "in-progress" },
  { value: "todo", label: "To do", matches: (status) => status === "not-started" || status === "overdue" },
]

const TYPE_ICON: Record<GradeAssessment["type"], LucideIcon> = {
  quiz: FileText,
  assignment: ClipboardList,
  test: GraduationCap,
}
const TYPE_LABEL: Record<GradeAssessment["type"], string> = { quiz: "Quiz", assignment: "Assignment", test: "Test" }

export interface GradesViewProps {
  /** student: the signed-in student's own grades. tutor: a tutor looking at one student. */
  mode: "student" | "tutor"
  courses: GradeCourse[] | undefined
  assessments: GradeAssessment[] | undefined
  attempts: GradeAttempt[] | undefined
  drafts: GradeDraft[] | undefined
}

// Every assessment the student can take, filtered by course, with analytics above the list.
// The course filter scopes everything below it: tiles, charts and list always agree.
export function GradesView({ mode, courses, assessments, attempts, drafts }: GradesViewProps) {
  const [now] = useState(() => Date.now())
  const [courseId, setCourseId] = useState("all")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  const allRows = useMemo(
    () => (courses && assessments && attempts && drafts ? buildGradeRows(assessments, courses, attempts, drafts, now) : null),
    [courses, assessments, attempts, drafts, now],
  )

  if (!allRows || !courses || !attempts) return <GradesViewLoading />

  const coursesWithWork = courses.filter((course) => allRows.some((row) => row.assessment.courseId === course._id))
  const selectedCourse = coursesWithWork.find((course) => course._id === courseId)
  const scope = selectedCourse ? selectedCourse._id : "all"
  const rows = scope === "all" ? allRows : allRows.filter((row) => row.assessment.courseId === scope)
  const summary = summarize(rows, attempts, now)

  if (allRows.length === 0) {
    const noCourses = courses.length === 0
    return (
      <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
        <ListChecks className="mx-auto mb-3 size-8 text-muted-foreground" />
        <p className="font-medium">{noCourses ? "No courses yet" : "No assessments yet"}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "student"
            ? noCourses
              ? "You're not enrolled in any courses yet. Once your tutor enrols you, your assessments and grades show up here."
              : "When your courses have quizzes or assignments, they will show up here."
            : noCourses
              ? "This student isn't enrolled in any courses yet."
              : "This student's courses have no assessments yet."}
        </p>
      </div>
    )
  }

  const assessmentById = new Map(rows.map((row) => [row.assessment._id, row]))
  const trendPoints = summary.markedAttempts.map((attempt) => {
    const row = assessmentById.get(attempt.assessmentId)
    return {
      id: attempt._id,
      score: attempt.score ?? 0,
      title: row?.assessment.title ?? "Assessment",
      detail: `${row?.course?.code ?? ""} · ${shortDate(attempt.completedAt)}`,
    }
  })

  const courseBars = coursesWithWork
    .map((course) => {
      const ids = new Set(allRows.filter((row) => row.assessment.courseId === course._id).map((row) => row.assessment._id))
      const scores = attempts.filter((a) => ids.has(a.assessmentId) && isMarked(a)).map((a) => a.score ?? 0)
      const avg = average(scores)
      return avg === null
        ? null
        : { id: course._id, label: course.name, sublabel: `${course.code} · ${scores.length} marked`, average: avg }
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort((a, b) => b.average - a.average)

  const filter = STATUS_FILTERS.find((option) => option.value === statusFilter) ?? STATUS_FILTERS[0]
  const listed = rows.filter((row) => filter.matches(row.status))
  const groups = (scope === "all" ? coursesWithWork : coursesWithWork.filter((c) => c._id === scope))
    .map((course) => ({ course, rows: listed.filter((row) => row.assessment.courseId === course._id) }))
    .filter((group) => group.rows.length > 0)

  const nextDue = summary.dueSoon[0]

  return (
    <div className="space-y-6">
      {/* Filter row: scopes every tile, chart and list below. */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={scope} onValueChange={setCourseId}>
          <SelectTrigger className="w-full bg-card sm:w-96" aria-label="Course">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All courses</SelectItem>
            {coursesWithWork.map((course) => (
              <SelectItem key={course._id} value={course._id}>
                {course.code} · {course.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          {summary.total} assessment{summary.total === 1 ? "" : "s"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          icon={TrendingUp}
          tint="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
          label="Average score"
          value={summary.average === null ? "–" : `${summary.average}%`}
          detail={
            summary.markedAttempts.length > 0
              ? `From ${summary.markedAttempts.length} marked submission${summary.markedAttempts.length === 1 ? "" : "s"}`
              : "Nothing marked yet"
          }
        />
        <StatTile
          icon={ListChecks}
          tint="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
          label="Submitted"
          value={`${summary.submitted} of ${summary.total}`}
          detail={
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-chart-score"
                style={{ width: `${summary.total ? (summary.submitted / summary.total) * 100 : 0}%` }}
              />
            </span>
          }
        />
        <StatTile
          icon={Clock}
          tint="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
          label="Waiting for marking"
          value={String(summary.counts.pending)}
          detail={mode === "student" ? "Your tutor marks written answers" : "Submitted, not yet marked"}
        />
        <StatTile
          icon={CalendarClock}
          tint="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
          label="Due in 7 days"
          value={String(summary.dueSoon.length)}
          detail={nextDue ? `Next: ${dueLabel(nextDue.due ?? 0, now)}` : "Nothing due this week"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Scores over time"
          subtitle="Each marked submission, oldest to newest"
        >
          {trendPoints.length > 0 ? (
            <ScoreTrendChart
              points={trendPoints}
              firstLabel={shortDate(summary.markedAttempts[0].completedAt)}
              lastLabel={shortDate(summary.markedAttempts[summary.markedAttempts.length - 1].completedAt)}
            />
          ) : (
            <div className="flex h-[220px] flex-col items-center justify-center text-center text-sm text-muted-foreground">
              <TrendingUp className="mb-2 size-6" />
              Scores show up here once work is marked.
            </div>
          )}
        </ChartCard>
        <ChartCard title="Progress" subtitle="Where each assessment stands">
          <StatusBreakdown counts={summary.counts} total={summary.total} submitted={summary.submitted} />
        </ChartCard>
      </div>

      {scope === "all" && courseBars.length >= 2 && (
        <ChartCard title="Average score by course" subtitle="Across every marked submission in the course">
          <AverageBars rows={courseBars} />
        </ChartCard>
      )}

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight">Assessments</h2>
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="inline-flex gap-1 rounded-full border bg-card p-1" role="group" aria-label="Show">
              {STATUS_FILTERS.map((option) => {
                const count = rows.filter((row) => option.matches(row.status)).length
                const active = option.value === filter.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(option.value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium transition-colors",
                      active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {option.label}
                    <span className={cn("text-xs tabular-nums", active ? "opacity-80" : "opacity-70")}>{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No assessments match this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map(({ course, rows: groupRows }) => {
              const courseRows = rows.filter((row) => row.assessment.courseId === course._id)
              const ids = new Set(courseRows.map((row) => row.assessment._id))
              const courseAverage = average(
                attempts.filter((a) => ids.has(a.assessmentId) && isMarked(a)).map((a) => a.score ?? 0),
              )
              const done = courseRows.filter((row) => row.status === "graded" || row.status === "pending").length
              return (
                <div key={course._id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                  <div className="flex items-center gap-3 border-b bg-muted/30 px-4 py-3 sm:px-5">
                    <span className={cn("size-3 shrink-0 rounded-full", course.color)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{course.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {course.code} · {done} of {courseRows.length} submitted
                        {courseAverage !== null && ` · ${courseAverage}% average`}
                      </p>
                    </div>
                  </div>
                  <ul className="divide-y">
                    {groupRows.map((row) => (
                      <AssessmentRow key={row.assessment._id} row={row} mode={mode} now={now} />
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function AssessmentRow({ row, mode, now }: { row: GradeRow; mode: "student" | "tutor"; now: number }) {
  const { assessment, latest } = row
  const Icon = TYPE_ICON[assessment.type]
  const assessmentHref = `/courses/${assessment.courseId}/assessments/${assessment._id}`
  const resultsHref = latest ? `${assessmentHref}/results?attemptId=${latest._id}` : assessmentHref
  const locked = Boolean(assessment.locked || assessment.passwordLocked)

  const meta: string[] = [`${TYPE_LABEL[assessment.type]} · ${assessment.questionCount} question${assessment.questionCount === 1 ? "" : "s"}`]
  if (latest) {
    meta.push(`Submitted ${shortDate(latest.completedAt)}`)
    if (row.attemptCount > 1) meta.push(`${row.attemptCount} attempts${row.best !== null ? ` · best ${row.best}%` : ""}`)
  } else {
    if (row.draftUpdatedAt) meta.push(`Last saved ${shortDate(row.draftUpdatedAt)}`)
    if (row.due !== null) meta.push(`${row.status === "overdue" ? "Was due" : "Due"} ${dueLabel(row.due, now)}`)
  }

  let action: ReactNode = null
  if (mode === "student") {
    if (latest) {
      action = (
        <Button asChild size="sm" variant="outline">
          <Link href={resultsHref}>View results</Link>
        </Button>
      )
    } else if (locked) {
      action = (
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <LockKeyhole className="size-4" />
          Locked
        </span>
      )
    } else {
      action = (
        <Button asChild size="sm" variant={row.status === "overdue" ? "outline" : "default"}>
          <Link href={assessmentHref}>{row.status === "in-progress" ? "Continue" : row.status === "overdue" ? "Open" : "Start"}</Link>
        </Button>
      )
    }
  } else if (latest) {
    action =
      row.status === "pending" ? (
        <Button asChild size="sm">
          <Link href={`/tutor/grading/${latest._id}`}>Mark now</Link>
        </Button>
      ) : (
        <Button asChild size="sm" variant="outline">
          <Link href={resultsHref}>View results</Link>
        </Button>
      )
  }

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-medium leading-snug">{assessment.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{meta.join(" · ")}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 pl-13 sm:justify-end sm:pl-0">
        {row.status === "graded" ? <ScoreBadge score={row.score} className="size-11" /> : <StatusPill status={row.status} />}
        {action && <div className="flex shrink-0 justify-end sm:w-28">{action}</div>}
      </div>
    </li>
  )
}


function ChartCard({
  title,
  subtitle,
  className,
  children,
}: {
  title: string
  subtitle: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5 shadow-sm", className)}>
      <h3 className="font-semibold">{title}</h3>
      <p className="mb-4 text-xs text-muted-foreground">{subtitle}</p>
      {children}
    </section>
  )
}

function GradesViewLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading grades">
      <div className="h-9 w-full animate-pulse rounded-md bg-muted sm:w-80" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl bg-muted lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
      <span className="sr-only">Loading grades…</span>
    </div>
  )
}
