"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { ArrowRight, Sparkles } from "lucide-react"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"

function greeting(hour: number) {
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

const noSubscription = () => () => {}

// The greeting and date in the reader's own timezone. The server (UTC) has no say: it renders
// a neutral greeting, and the browser fills in the real one straight after hydration.
function useLocalGreeting() {
  const value = useSyncExternalStore(
    noSubscription,
    () => {
      const now = new Date()
      const date = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })
      return `${greeting(now.getHours())}|${date}`
    },
    () => null,
  )
  if (value === null) return { hello: "Welcome back", date: null }
  const [hello, date] = value.split("|")
  return { hello, date }
}

export function WelcomeBanner() {
  const me = useQuery(api.users.me)
  const courses = useQuery(api.courses.list)
  const attempts = useQuery(api.attempts.listForCurrentUser)

  const { hello, date } = useLocalGreeting()
  const firstName = (me?.username || me?.name || "").split(" ")[0]
  const graded = (attempts ?? []).filter((a) => a.score !== null)
  const average =
    graded.length > 0 ? Math.round(graded.reduce((sum, a) => sum + (a.score ?? 0), 0) / graded.length) : null

  let summary = "Pick a course below to get started."
  if (courses && !courses.some((course) => course.enrolled)) {
    summary = "You're not enrolled in any courses yet. Your tutor will enrol you, and your courses will show up below."
  } else if (attempts && attempts.length > 0) {
    summary = `You have completed ${attempts.length} assessment${attempts.length === 1 ? "" : "s"}`
    summary += average !== null ? ` with an average of ${average}%. Keep it going!` : ". Keep it going!"
  }

  return (
    <section className="bg-brand-gradient relative overflow-hidden rounded-3xl px-6 py-8 text-white shadow-lg shadow-blue-900/10 sm:px-10 sm:py-10">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-white/10" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 right-32 size-56 rounded-full bg-secondary/20" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="flex min-h-5 items-center gap-2 text-sm font-medium text-blue-100">
            <Sparkles className="size-4 text-secondary" />
            {date}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {hello}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-2 max-w-xl text-blue-100">{summary}</p>
        </div>
        <Button
          asChild
          size="lg"
          className="h-11 shrink-0 self-start bg-white px-6 text-blue-800 shadow-md hover:bg-blue-50 md:self-auto"
        >
          <Link href="/grades">
            View my grades
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
