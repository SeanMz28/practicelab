"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { GradesView } from "@/components/grades/grades-view"

// The signed-in student's own grades. Hidden assessments, and courses the student cannot open,
// are already left out by these queries.
export function StudentGrades() {
  const courses = useQuery(api.courses.list)
  const assessments = useQuery(api.assessments.list)
  const attempts = useQuery(api.attempts.listForCurrentUser)
  const drafts = useQuery(api.attempts.listMyDrafts)

  return <GradesView mode="student" courses={courses} assessments={assessments} attempts={attempts} drafts={drafts} />
}
