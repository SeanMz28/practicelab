"use client"

import { useMemo, useState } from "react"
import { useQuery } from "convex/react"
import { Search, Users } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { Input } from "@/components/ui/input"
import { shortDate } from "@/lib/grades"
import { EnrolButton, initials, useEnrolmentActions } from "@/components/tutor/enrolment"

interface Student {
  id: string
  name: string
  email: string
  joinedAt: number
}

// The Students tab of a course's Manage page: who is enrolled, and every other student, with a
// button to enrol or remove each one.
export function CourseStudentsManager({ courseId, courseCode }: { courseId: Id<"courses">; courseCode: string }) {
  const students = useQuery(api.users.listStudents)
  const enrolments = useQuery(api.enrolments.listForTutor)
  const { setEnrolled, isBusy } = useEnrolmentActions()
  const [search, setSearch] = useState("")

  const enrolledIds = useMemo(
    () => new Set((enrolments ?? []).filter((e) => e.courseId === courseId).map((e) => e.userId)),
    [enrolments, courseId],
  )

  if (!students || !enrolments) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading students">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    )
  }

  const query = search.trim().toLocaleLowerCase()
  const matches = (student: Student) =>
    !query || student.name.toLocaleLowerCase().includes(query) || student.email.toLocaleLowerCase().includes(query)
  const byName = (a: Student, b: Student) => a.name.localeCompare(b.name)
  const enrolled = students.filter((s) => enrolledIds.has(s.id)).filter(matches).sort(byName)
  // Newest sign-ups first: they are the ones most likely waiting to be enrolled.
  const others = students
    .filter((s) => !enrolledIds.has(s.id))
    .filter(matches)
    .sort((a, b) => b.joinedAt - a.joinedAt)

  const row = (student: Student, isEnrolled: boolean) => (
    <li key={student.id} className="flex items-center gap-3 px-4 py-3">
      <span className="bg-brand-gradient flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
        {initials(student.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{student.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {isEnrolled ? student.email : `Joined ${shortDate(student.joinedAt)} · ${student.email}`}
        </p>
      </div>
      <EnrolButton
        enrolled={isEnrolled}
        busy={isBusy(student.id, courseId)}
        onChange={(next) => setEnrolled(student.id, courseId, next)}
        label={`${student.name} ${isEnrolled ? "from" : "in"} ${courseCode}`}
      />
    </li>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Students</h2>
          <p className="text-sm text-muted-foreground">
            {enrolledIds.size} of {students.length} student{students.length === 1 ? "" : "s"} enrolled. Only enrolled
            students can open this course and take its assessments.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            aria-label="Search students"
            className="pl-9"
          />
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="border-b bg-muted/30 px-4 py-3">
          <h3 className="font-semibold">
            Enrolled <span className="font-normal text-muted-foreground">· {enrolledIds.size}</span>
          </h3>
        </div>
        {enrolled.length === 0 ? (
          <p className="flex items-center gap-2 px-4 py-8 text-sm text-muted-foreground">
            <Users className="size-4" />
            {query ? "No enrolled students match your search." : "No one is enrolled yet. Enrol students from the list below."}
          </p>
        ) : (
          <ul className="divide-y">{enrolled.map((student) => row(student, true))}</ul>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="border-b bg-muted/30 px-4 py-3">
          <h3 className="font-semibold">
            Not enrolled <span className="font-normal text-muted-foreground">· {students.length - enrolledIds.size}</span>
          </h3>
        </div>
        {others.length === 0 ? (
          <p className="px-4 py-8 text-sm text-muted-foreground">
            {query ? "No other students match your search." : "Every student is enrolled in this course."}
          </p>
        ) : (
          <ul className="divide-y">{others.map((student) => row(student, false))}</ul>
        )}
      </section>
    </div>
  )
}
