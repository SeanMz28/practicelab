"use client"

import { useState, type ReactNode } from "react"
import { useMutation } from "convex/react"
import { Check, Loader2, Plus } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { HiddenStatusBadge } from "@/components/access/hidden-status-badge"
import { cn } from "@/lib/utils"

// Tutor controls for enrolling students in courses, shared by the Students pages and the
// Students tab of a course's Manage page.

/** Enrols or removes a student, tracking which student-course pairs are being saved. */
export function useEnrolmentActions() {
  const enrol = useMutation(api.enrolments.enrol)
  const unenrol = useMutation(api.enrolments.unenrol)
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set())

  const setEnrolled = async (userId: string, courseId: Id<"courses">, enrolled: boolean) => {
    const key = `${userId} ${courseId}`
    setBusy((previous) => new Set(previous).add(key))
    try {
      if (enrolled) await enrol({ userId, courseId })
      else await unenrol({ userId, courseId })
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not save the enrolment. Try again.")
    } finally {
      setBusy((previous) => {
        const next = new Set(previous)
        next.delete(key)
        return next
      })
    }
  }

  return {
    setEnrolled,
    isBusy: (userId: string, courseId: string) => busy.has(`${userId} ${courseId}`),
  }
}

/** "Enrol" for someone not enrolled, "Remove" for someone who is. */
export function EnrolButton({
  enrolled,
  busy,
  onChange,
  label,
}: {
  enrolled: boolean
  busy: boolean
  onChange: (enrolled: boolean) => void
  /** Who or what the button is for, for screen readers: "Enrol {label}". */
  label: string
}) {
  return enrolled ? (
    <Button
      size="sm"
      variant="outline"
      disabled={busy}
      onClick={() => onChange(false)}
      aria-label={`Remove ${label}`}
      className="w-24 shrink-0"
    >
      {busy && <Loader2 className="size-4 animate-spin" />}
      Remove
    </Button>
  ) : (
    <Button size="sm" disabled={busy} onClick={() => onChange(true)} aria-label={`Enrol ${label}`} className="w-24 shrink-0">
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
      Enrol
    </Button>
  )
}

export function EnrolledMark() {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
      <Check className="size-3.5" />
      Enrolled
    </span>
  )
}

export interface EnrolmentCourse {
  _id: Id<"courses">
  name: string
  code: string
  color: string
  hidden?: boolean
}

/** A dialog listing every course, to enrol one student in courses or remove them. */
export function StudentEnrolmentDialog({
  student,
  courses,
  enrolledCourseIds,
  trigger,
}: {
  student: { id: string; name: string }
  courses: EnrolmentCourse[]
  enrolledCourseIds: ReadonlySet<string>
  trigger: ReactNode
}) {
  const { setEnrolled, isBusy } = useEnrolmentActions()
  const count = courses.filter((course) => enrolledCourseIds.has(course._id)).length

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Courses for {student.name}</DialogTitle>
          <DialogDescription>
            Students can open a course and take its assessments once they&apos;re enrolled. Removing a student keeps
            their work, and it comes back if you enrol them again.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Enrolled in {count} of {courses.length} course{courses.length === 1 ? "" : "s"}
        </p>
        <ul className="divide-y rounded-xl border">
          {courses.map((course) => {
            const enrolled = enrolledCourseIds.has(course._id)
            return (
              <li key={course._id} className="flex items-center gap-3 px-3 py-3">
                <span className={cn("size-3 shrink-0 rounded-full", course.color)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{course.name}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {course.code}
                    {enrolled && <EnrolledMark />}
                    <HiddenStatusBadge hidden={course.hidden ?? false} className="px-1.5 py-0 text-[11px]" />
                  </div>
                </div>
                <EnrolButton
                  enrolled={enrolled}
                  busy={isBusy(student.id, course._id)}
                  onChange={(next) => setEnrolled(student.id, course._id, next)}
                  label={`${student.name} ${enrolled ? "from" : "in"} ${course.code}`}
                />
              </li>
            )
          })}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}
