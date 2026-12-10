"use client"

import Link from "next/link"
import { useMemo, useState, type ReactNode } from "react"
import { useQuery } from "convex/react"
import { ArrowRight, CircleCheck, Clock, TrendingUp, Users, type LucideIcon } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AverageBars, type AverageBarRow } from "@/components/grades/average-bars"
import { ScoreBadge } from "@/components/grades/grade-badges"
import { StatTile } from "@/components/grades/stat-tile"
import { cn } from "@/lib/utils"
import { assignableAssessments, average, buildGradeRows, isMarked, shortDate, summarize } from "@/lib/grades"

const WEEK = 7 * 24 * 60 * 60 * 1000

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export default function TutorStudentsPage() {
  const students = useQuery(api.users.listStudents)
  const allAttempts = useQuery(api.attempts.list)
  const drafts = useQuery(api.attempts.listDraftsForTutor, {})
  const courses = useQuery(api.courses.listForTutor)
  const allAssessments = useQuery(api.assessments.listForTutor)
  const [courseId, setCourseId] = useState("all")
  const [now] = useState(() => Date.now())

  const data = useMemo(() => {
    if (!students || !allAttempts || !drafts || !courses || !allAssessments) return null
    const studentIds = new Set(students.map((student) => student.id))
    // Tutors trying an assessment out are not students: leave their attempts out of every number.
    const attempts = allAttempts.filter((attempt) => studentIds.has(attempt.userId))
    const started = new Set([...attempts.map((a) => a.assessmentId), ...drafts.map((d) => d.assessmentId)])
    const assessments = assignableAssessments(allAssessments, courses, started)
    return { attempts, assessments }
  }, [students, allAttempts, drafts, courses, allAssessments])

  if (!data || !students || !drafts || !courses) {
    return (
      <Shell>
        <div className="space-y-6" role="status" aria-label="Loading students">
          <div className="h-9 w-full animate-pulse rounded-md bg-muted sm:w-80" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-2xl bg-muted" />
        </div>
      </Shell>
    )
  }

  const coursesWithWork = courses.filter((course) => data.assessments.some((a) => a.courseId === course._id))
  const scope = coursesWithWork.some((course) => course._id === courseId) ? courseId : "all"
  const assessments = scope === "all" ? data.assessments : data.assessments.filter((a) => a.courseId === scope)
  const inScope = new Set(assessments.map((a) => a._id))
  const attempts = data.attempts.filter((attempt) => inScope.has(attempt.assessmentId))
  const markedScores = attempts.filter(isMarked).map((attempt) => attempt.score ?? 0)
  const pending = attempts.filter((attempt) => !isMarked(attempt)).length

  const rows = students
    .map((student) => {
      const own = attempts.filter((attempt) => attempt.userId === student.id)
      const ownDrafts = drafts.filter((draft) => draft.userId === student.id && inScope.has(draft.assessmentId))
      const summary = summarize(buildGradeRows(assessments, courses, own, ownDrafts, now), own, now)
      const lastActive = Math.max(
        0,
        ...own.map((attempt) => Date.parse(attempt.completedAt)),
        ...ownDrafts.map((draft) => Date.parse(draft.updatedAt)),
      )
      return { student, summary, lastActive }
    })
    .sort((a, b) => b.lastActive - a.lastActive || a.student.name.localeCompare(b.student.name))

  const activeThisWeek = rows.filter((row) => row.lastActive > now - WEEK).length
  const possible = students.length * assessments.length
  const submitted = rows.reduce((sum, row) => sum + row.summary.submitted, 0)

  // Course averages across the class, or, for one course, each assessment's average.
  const bars: AverageBarRow[] =
    scope === "all"
      ? coursesWithWork
          .map((course): AverageBarRow | null => {
            const ids = new Set(assessments.filter((a) => a.courseId === course._id).map((a) => a._id))
            const scores = attempts.filter((a) => ids.has(a.assessmentId) && isMarked(a)).map((a) => a.score ?? 0)
            const avg = average(scores)
            return avg === null
              ? null
              : { id: course._id, label: course.name, sublabel: `${course.code} · ${scores.length} marked`, average: avg }
          })
          .filter((row): row is AverageBarRow => row !== null)
          .sort((a, b) => b.average - a.average)
      : assessments
          .map((assessment): AverageBarRow | null => {
            const own = attempts.filter((a) => a.assessmentId === assessment._id)
            const avg = average(own.filter(isMarked).map((a) => a.score ?? 0))
            const by = new Set(own.map((a) => a.userId)).size
            return avg === null
              ? null
              : {
                  id: assessment._id,
                  label: assessment.title,
                  sublabel: `${by} of ${students.length} student${students.length === 1 ? "" : "s"} submitted`,
                  average: avg,
                }
          })
          .filter((row): row is AverageBarRow => row !== null)

  return (
    <Shell>
      <div className="space-y-6">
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
            {assessments.length} assessment{assessments.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile
            icon={Users}
            tint="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
            label="Students"
            value={String(students.length)}
            detail={`${activeThisWeek} active in the last 7 days`}
          />
          <StatTile
            icon={TrendingUp}
            tint="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
            label="Average score"
            value={markedScores.length > 0 ? `${average(markedScores)}%` : "–"}
            detail={`From ${markedScores.length} marked submission${markedScores.length === 1 ? "" : "s"}`}
          />
          <StatTile
            icon={CircleCheck}
            tint="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
            label="Work submitted"
            value={possible > 0 ? `${Math.round((submitted / possible) * 100)}%` : "–"}
            detail={`${submitted} of ${possible} student-assessments`}
          />
          <StatTile
            icon={Clock}
            tint="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
            label="Waiting for marking"
            value={String(pending)}
            detail={
              pending > 0 ? (
                <Link href="/tutor/grading" className="font-medium text-primary hover:underline">
                  Go to marking
                </Link>
              ) : (
                "All caught up"
              )
            }
          />
        </div>

        {bars.length > 0 && (
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">{scope === "all" ? "Average score by course" : "Average score by assessment"}</h3>
            <p className="mb-4 text-xs text-muted-foreground">Across every marked student submission</p>
            <AverageBars rows={bars} />
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b px-5 py-4">
            <h2 className="font-semibold">Students</h2>
            <p className="text-xs text-muted-foreground">Open a student to see every assessment, their scores and progress</p>
          </div>
          <ul className="divide-y md:hidden">
            {rows.length === 0 && <li className="py-10 text-center text-sm text-muted-foreground">No students yet</li>}
            {rows.map(({ student, summary, lastActive }) => (
              <li key={student.id}>
                <Link href={`/tutor/students/${student.id}`} className="flex items-center gap-3 px-4 py-4 hover:bg-muted/40">
                  <span className="bg-brand-gradient flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
                    {initials(student.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{student.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {summary.submitted} of {summary.total} submitted
                      {summary.counts.pending > 0 && ` · ${summary.counts.pending} waiting`}
                      {" · "}
                      {lastActive > 0 ? `active ${shortDate(lastActive)}` : "no activity yet"}
                    </p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-chart-score"
                        style={{ width: `${summary.total > 0 ? (summary.submitted / summary.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  {summary.average === null ? (
                    <span className="w-11 text-center text-muted-foreground">–</span>
                  ) : (
                    <ScoreBadge score={summary.average} className="size-11 text-xs" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Student</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Waiting</TableHead>
                <TableHead>Average</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead className="pr-5 text-right">
                  <span className="sr-only">Grades</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    No students yet
                  </TableCell>
                </TableRow>
              ) : (
                rows.map(({ student, summary, lastActive }) => {
                  const href = `/tutor/students/${student.id}`
                  const share = summary.total > 0 ? (summary.submitted / summary.total) * 100 : 0
                  return (
                    <TableRow key={student.id}>
                      <TableCell className="pl-5">
                        <Link href={href} className="flex items-center gap-3 font-medium hover:underline">
                          <span className="bg-brand-gradient flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
                            {initials(student.name)}
                          </span>
                          <span className="max-w-48 truncate">{student.name}</span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="w-32">
                          <p className="text-sm tabular-nums">
                            {summary.submitted} of {summary.total}
                          </p>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-chart-score" style={{ width: `${share}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "tabular-nums",
                            summary.counts.pending > 0 ? "font-semibold text-amber-700 dark:text-amber-400" : "text-muted-foreground",
                          )}
                        >
                          {summary.counts.pending}
                        </span>
                      </TableCell>
                      <TableCell>
                        {summary.average === null ? (
                          <span className="text-muted-foreground">–</span>
                        ) : (
                          <ScoreBadge score={summary.average} className="inline-flex size-auto rounded-lg px-2 py-1 text-xs" />
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {lastActive > 0 ? shortDate(lastActive) : "No activity yet"}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link href={href}>
                            View grades
                            <ArrowRight className="size-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </section>
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="container mx-auto flex-1 px-4 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="mt-1 text-muted-foreground">How your students are doing, by course</p>
        </div>
        {children}
      </main>
    </div>
  )
}
