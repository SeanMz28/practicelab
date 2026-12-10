"use client"

import type { LucideIcon } from "lucide-react"
import { BookOpen, Trophy, TrendingUp, Award } from "lucide-react"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { cn } from "@/lib/utils"

function StatCard({ label, value, icon: Icon, tint }: { label: string; value: string | number; icon: LucideIcon; tint: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      {/* Icon above the number on phones, beside it from tablet width up. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12", tint)}>
          <Icon className="size-5 sm:size-6" />
        </span>
        <div className="min-w-0">
          <p className="text-2xl font-bold tabular-nums tracking-tight sm:text-3xl">{value}</p>
          <p className="text-sm leading-tight text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  )
}

export function StatsCards() {
  const courses = useQuery(api.courses.list) ?? []
  // Only work in enrolled courses comes back, so every number here is about those courses.
  const attempts = useQuery(api.attempts.listForCurrentUser) ?? []
  const enrolledCount = courses.filter((course) => course.enrolled).length

  const graded = attempts.filter((a) => a.score !== null)
  const averageScore =
    graded.length > 0 ? Math.round(graded.reduce((acc, a) => acc + (a.score ?? 0), 0) / graded.length) : 0

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatCard
        label="Enrolled courses"
        value={enrolledCount}
        icon={BookOpen}
        tint="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
      />
      <StatCard
        label="Assessments done"
        value={attempts.length}
        icon={Trophy}
        tint="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
      />
      <StatCard
        label="Average score"
        value={averageScore > 0 ? `${averageScore}%` : "–"}
        icon={TrendingUp}
        tint="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
      />
      <StatCard
        label="Perfect scores"
        value={graded.filter((a) => a.score === 100).length}
        icon={Award}
        tint="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
      />
    </div>
  )
}
