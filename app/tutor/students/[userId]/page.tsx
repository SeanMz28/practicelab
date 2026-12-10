"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useQuery } from "convex/react"
import { ArrowLeft } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { GradesView } from "@/components/grades/grades-view"
import { assignableAssessments } from "@/lib/grades"

// One student's grades as a tutor sees them: the same view the student has, with links to mark
// work that is waiting.
export default function TutorStudentGradesPage() {
  const { userId } = useParams<{ userId: string }>()
  const users = useQuery(api.users.listByIds, { ids: [userId] })
  const attempts = useQuery(api.attempts.listForStudent, { userId })
  const drafts = useQuery(api.attempts.listDraftsForTutor, { userId })
  const courses = useQuery(api.courses.listForTutor)
  const allAssessments = useQuery(api.assessments.listForTutor)

  const assessments = useMemo(() => {
    if (!allAssessments || !courses || !attempts || !drafts) return undefined
    const started = new Set([...attempts.map((a) => a.assessmentId as string), ...drafts.map((d) => d.assessmentId as string)])
    return assignableAssessments(allAssessments, courses, started)
  }, [allAssessments, courses, attempts, drafts])

  const student = users?.[0]
  const name = student?.name ?? (users ? "Unknown student" : "")
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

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
            {initials || "…"}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{name || "Loading…"}</h1>
            <p className="truncate text-sm text-muted-foreground">{student?.email ?? "Student"}</p>
          </div>
        </div>

        <GradesView mode="tutor" courses={courses} assessments={assessments} attempts={attempts} drafts={drafts} />
      </main>
    </div>
  )
}
