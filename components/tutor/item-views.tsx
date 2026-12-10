"use client"

import { useMemo, useState } from "react"
import type { FunctionReturnType } from "convex/server"
import { ChevronDown, Eye } from "lucide-react"
import type { api } from "@/convex/_generated/api"
import type { AssessmentProgress } from "@/convex/views"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type CourseActivity = FunctionReturnType<typeof api.views.courseActivity>

interface ItemViewsProps {
  /** views.courseActivity for the item's course; undefined while it loads. */
  activity: CourseActivity | undefined
  itemType: "note" | "assessment"
  itemId: string
}

interface ViewerRow {
  userId: string
  name: string
  email: string
  view: { firstViewedAt: string; lastViewedAt: string; viewCount: number } | null
  progress: { status: AssessmentProgress; attemptCount: number } | null
}

const progressBadge: Record<AssessmentProgress, { label: string; className: string }> = {
  "in-progress": {
    label: "In progress",
    className:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400",
  },
  "needs-grading": {
    label: "Needs grading",
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  },
  submitted: {
    label: "Submitted",
    className:
      "border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400",
  },
  graded: {
    label: "Graded",
    className:
      "border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400",
  },
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
}

/**
 * "Viewed by 12 of 15 students" under a note or assessment on the tutor's course page, opening
 * into who viewed it and when, and who has not. An assessment also counts students with an
 * attempt or saved answers as having opened it, since some did so before visits were recorded.
 */
export function ItemViews({ activity, itemType, itemId }: ItemViewsProps) {
  const [expanded, setExpanded] = useState(false)
  const isAssessment = itemType === "assessment"
  const verb = isAssessment ? "Opened" : "Viewed"

  const { opened, notOpened } = useMemo(() => {
    if (!activity) return { opened: [] as ViewerRow[], notOpened: [] as CourseActivity["students"] }
    const views = new Map(
      activity.views
        .filter((view) => view.itemType === itemType && view.itemId === itemId)
        .map((view) => [view.userId, view]),
    )
    const progress = new Map(
      isAssessment
        ? activity.assessmentProgress
            .filter((entry) => entry.assessmentId === itemId)
            .map((entry) => [entry.userId, entry])
        : [],
    )
    const opened: ViewerRow[] = []
    const notOpened: CourseActivity["students"] = []
    for (const student of activity.students) {
      const view = views.get(student.id) ?? null
      const studentProgress = progress.get(student.id) ?? null
      if (view || studentProgress) {
        opened.push({ userId: student.id, name: student.name, email: student.email, view, progress: studentProgress })
      } else {
        notOpened.push(student)
      }
    }
    // Most recent first; rows without a recorded visit go last.
    opened.sort((a, b) => {
      if (a.view && b.view) return b.view.lastViewedAt.localeCompare(a.view.lastViewedAt)
      if (a.view || b.view) return a.view ? -1 : 1
      return a.name.localeCompare(b.name)
    })
    return { opened, notOpened }
  }, [activity, itemType, itemId, isAssessment])

  if (activity === undefined) {
    return <p className="text-sm text-muted-foreground">Loading who has {verb.toLowerCase()} this…</p>
  }

  const total = activity.students.length
  if (total === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Eye className="h-4 w-4" />
        No students have opened anything in this course yet.
      </p>
    )
  }

  const percent = Math.round((opened.length / total) * 100)
  const unrecorded = opened.some((row) => !row.view)

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
      >
        <Eye className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span>
          {verb} by{" "}
          <span className="font-semibold">
            {opened.length} of {total}
          </span>{" "}
          {total === 1 ? "student" : "students"}
        </span>
        <Progress
          value={percent}
          className="h-1.5 w-20 shrink-0 bg-muted dark:bg-muted sm:w-28"
          aria-label={`${percent}%`}
        />
        <ChevronDown
          className={cn(
            "ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
        />
      </button>

      {expanded && (
        <div className="mt-3 space-y-4">
          {opened.length > 0 && (
            // w-0 min-w-full keeps the table from widening the card on a phone; it scrolls instead.
            <div className="w-0 min-w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    {isAssessment && <TableHead>Progress</TableHead>}
                    <TableHead>Last {verb.toLowerCase()}</TableHead>
                    <TableHead>First {verb.toLowerCase()}</TableHead>
                    <TableHead className="text-right">Visits</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {opened.map((row) => (
                    <TableRow key={row.userId}>
                      <TableCell>
                        <div className="font-medium">{row.name}</div>
                        <div className="text-xs text-muted-foreground">{row.email}</div>
                      </TableCell>
                      {isAssessment && (
                        <TableCell>
                          {row.progress ? (
                            <Badge variant="outline" className={progressBadge[row.progress.status].className}>
                              {progressBadge[row.progress.status].label}
                              {row.progress.attemptCount > 1 && ` · ${row.progress.attemptCount} attempts`}
                            </Badge>
                          ) : (
                            <span className="text-sm text-muted-foreground">Not started</span>
                          )}
                        </TableCell>
                      )}
                      {row.view ? (
                        <>
                          <TableCell className="whitespace-nowrap">{formatDateTime(row.view.lastViewedAt)}</TableCell>
                          <TableCell className="whitespace-nowrap text-muted-foreground">
                            {formatDateTime(row.view.firstViewedAt)}
                          </TableCell>
                          <TableCell className="text-right">{row.view.viewCount}</TableCell>
                        </>
                      ) : (
                        <TableCell colSpan={3} className="text-muted-foreground">
                          No visit recorded
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {notOpened.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">
                Not {verb.toLowerCase()} yet ({notOpened.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {notOpened.map((student) => (
                  <Badge key={student.id} variant="outline" className="font-normal" title={student.email}>
                    {student.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Out of the {total} {total === 1 ? "student" : "students"} who have opened or attempted anything in
            this course.
            {unrecorded && " Some opened it before visits were recorded, so only their progress shows."}
          </p>
        </div>
      )}
    </div>
  )
}
