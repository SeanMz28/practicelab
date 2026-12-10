"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useQuery } from "convex/react"
import { ArrowLeft, BookOpen } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { Button } from "@/components/ui/button"
import { GradesView } from "@/components/grades/grades-view"
import { StudentEnrolmentDialog, initials } from "@/components/tutor/enrolment"
import { assignableAssessments } from "@/lib/grades"
import { cn } from "@/lib/utils"

// One student as a tutor sees them: the courses they are enrolled in (with a dialog to change
// that), then the same grades view the student has, with links to mark work that is waiting.
// Grades only cover the courses the student is enrolled in.
export default function TutorStudentGradesPage() {
  const { userId } = useParams<{ userId: string }>()
  const users = useQuery(api.users.listByIds, { ids: [userId] })
  const attempts = useQuery(api.attempts.listForStudent, { userId })
  const drafts = useQuery(api.attempts.listDraftsForTutor, { userId })
  const courses = useQuery(api.courses.listForTutor)
  const allAssessments = useQuery(api.assessments.listForTutor)
  const enrolments = useQuery(api.enrolments.listForTutor)

  const enrolledCourseIds = useMemo(
    () => (enrolments ? new Set<string>(enrolments.filter((e) => e.userId === userId).map((e) => e.courseId)) : undefined),
    [enrolments, userId],
  )
  const enrolledCourses = useMemo(
    () => (courses && enrolledCourseIds ? courses.filter((course) => enrolledCourseIds.has(course._id)) : undefined),
    [courses, enrolledCourseIds],
  )
  const assessments = useMemo(() => {
    if (!allAssessments || !courses || !attempts || !drafts || !enrolledCourseIds) return undefined
    const started = new Set([...attempts.map((a) => a.assessmentId as string), ...drafts.map((d) => d.assessmentId as string)])
    return assignableAssessments(allAssessments, courses, started).filter((a) => enrolledCourseIds.has(a.courseId))
  }, [allAssessments, courses, attempts, drafts, enrolledCourseIds])

  const student = users?.[0]
  const name = student?.name ?? (users ? "Unknown student" : "")

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="container mx-auto flex-1 px-4 py-6 sm:py-8">
        <Link
          href="/tutor/students"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All students
        </Link>

        <div className="mb-6 flex items-center gap-4">
          <span className="bg-brand-gradient flex size-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold text-white shadow-md">
            {initials(name) || "…"}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{name || "Loading…"}</h1>
            <p className="truncate text-sm text-muted-foreground">{student?.email ?? "Student"}</p>
          </div>
        </div>

        {student && courses && enrolledCourses && enrolledCourseIds ? (
          <section className="mb-6 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                  <BookOpen className="size-4" />
                </span>
                <div>
                  <h2 className="font-semibold">Courses</h2>
                  <p className="text-xs text-muted-foreground">
                    {enrolledCourses.length === 0
                      ? "Not enrolled in any course yet, so they can't open any course"
                      : `Enrolled in ${enrolledCourses.length} course${enrolledCourses.length === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <StudentEnrolmentDialog
                student={student}
                courses={courses}
                enrolledCourseIds={enrolledCourseIds}
                trigger={
                  <Button size="sm" variant={enrolledCourses.length === 0 ? "default" : "outline"}>
                    {enrolledCourses.length === 0 ? "Enrol in courses" : "Manage courses"}
                  </Button>
                }
              />
            </div>
            {enrolledCourses.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {enrolledCourses.map((course) => (
                  <li
                    key={course._id}
                    className="inline-flex max-w-full items-center gap-2 rounded-full border bg-background px-3 py-1 text-sm"
                  >
                    <span className={cn("size-2.5 shrink-0 rounded-full", course.color)} />
                    <span className="font-medium">{course.code}</span>
                    <span className="hidden truncate text-muted-foreground sm:inline">{course.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : users && !student ? null : (
          <div className="mb-6 h-[74px] animate-pulse rounded-2xl bg-muted" />
        )}

        <GradesView mode="tutor" courses={enrolledCourses} assessments={assessments} attempts={attempts} drafts={drafts} />
      </main>
    </div>
  )
}
