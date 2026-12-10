"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Clock, ListChecks } from "lucide-react"
import { cn } from "@/lib/utils"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"

export function RecentActivity() {
  const attempts = useQuery(api.attempts.listForCurrentUser) ?? []
  const assessments = useQuery(api.assessments.list) ?? []
  const courses = useQuery(api.courses.list) ?? []

  const getRelativeTime = (date: Date) => {
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`
    return date.toLocaleDateString()
  }

  const recent = [...attempts]
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 3)
    .map((attempt) => {
      const assessment = assessments.find((a) => a._id === attempt.assessmentId)
      const course = assessment ? courses.find((c) => c._id === assessment.courseId) : undefined
      return {
        id: attempt._id,
        title: assessment?.title ?? "Assessment",
        course: course?.name ?? "",
        score: attempt.score,
        date: getRelativeTime(new Date(attempt.completedAt)),
      }
    })

  if (recent.length === 0) {
    return (
      <Card className="rounded-2xl">
        <CardContent className="p-8 text-center text-muted-foreground">
          <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
            <ListChecks className="size-6" />
          </span>
          <p className="font-medium text-foreground">No activity yet</p>
          <p className="mt-1 text-sm">Your finished quizzes and assignments will show up here.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl py-2">
      <CardContent className="px-2">
        <ul>
          {recent.map((activity) => (
            <li key={activity.id} className="flex items-center gap-3 rounded-xl px-3 py-3">
              <ScorePill score={activity.score} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{activity.title}</p>
                <p className="truncate text-xs text-muted-foreground">{activity.course}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" />
                  {activity.date}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

// The score in a coloured circle: green from 75%, amber from 50%, red below; grey while it is being marked.
function ScorePill({ score }: { score: number | null }) {
  const tone =
    score === null
      ? "bg-muted text-muted-foreground"
      : score >= 75
        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
        : score >= 50
          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
          : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
  return (
    <span
      className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold tabular-nums", tone)}
      title={score === null ? "Waiting to be marked" : `Score: ${score}%`}
    >
      {score === null ? "…" : `${score}%`}
    </span>
  )
}
