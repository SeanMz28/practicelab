"use client"

import Link from "next/link"
import { ArrowRight, BookOpen, LockKeyhole } from "lucide-react"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { CourseGridLoading } from "@/components/loading/loading-states"
import { LockStatusBadge } from "@/components/access/lock-status-badge"
import { cn } from "@/lib/utils"

export function CourseGrid() {
  const courses = useQuery(api.courses.list)

  if (!courses) {
    return <CourseGridLoading />
  }

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-card p-10 text-center text-muted-foreground">
        <BookOpen className="mx-auto mb-3 size-8" />
        No courses yet.
      </div>
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {courses.map((course) => {
        const body = (
          <>
            {/* Course colour band */}
            <div className={cn("relative h-24", course.color)}>
              <div aria-hidden className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/20" />
                <BookOpen className="absolute -bottom-5 -right-3 size-28 rotate-[-12deg] text-white/15" />
              </div>
              <div className="absolute left-5 top-4 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-white/90 px-2 py-0.5 text-xs font-bold tracking-wide text-slate-800 shadow-sm">
                  {course.code}
                </span>
                <LockStatusBadge locked={course.locked} />
                <LockStatusBadge locked={!course.locked && course.passwordProtected} label="Password" />
              </div>
              <span className="absolute -bottom-6 left-5 z-10 flex size-12 items-center justify-center rounded-xl border-4 border-card bg-card shadow-md">
                <BookOpen className="size-5 text-primary" />
              </span>
            </div>
            <div className="flex flex-1 flex-col px-5 pb-5 pt-9">
              <h3 className="text-lg font-semibold leading-snug">{course.name}</h3>
              <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{course.description}</p>
              <div className="mt-auto pt-5">
                {course.locked ? (
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <LockKeyhole className="size-4" />
                    Course locked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Open course
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </div>
            </div>
          </>
        )

        const cardClass =
          "group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all"

        return course.locked ? (
          <div key={course._id} className={cn(cardClass, "opacity-75")} aria-disabled>
            {body}
          </div>
        ) : (
          <Link
            key={course._id}
            href={`/courses/${course._id}`}
            className={cn(
              cardClass,
              "hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            )}
          >
            {body}
          </Link>
        )
      })}
    </div>
  )
}
