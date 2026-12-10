"use client"

import { useMemo } from "react"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { GradesView } from "@/components/grades/grades-view"

// The signed-in student's own grades, for the courses they are enrolled in. The assessment and
// attempt queries already leave out hidden assessments and courses the student cannot open.
export function StudentGrades() {
  const courses = useQuery(api.courses.list)
  const assessments = useQuery(api.assessments.list)
  const attempts = useQuery(api.attempts.listForCurrentUser)
  const drafts = useQuery(api.attempts.listMyDrafts)
  const enrolled = useMemo(() => courses?.filter((course) => course.enrolled), [courses])

  return <GradesView mode="student" courses={enrolled} assessments={assessments} attempts={attempts} drafts={drafts} />
}
