import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ListChecks,
  Save,
  Smartphone,
  Sparkles,
} from "lucide-react"
import { isAuthenticated } from "@/lib/auth-server"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Logo } from "@/components/brand/logo"
import { MathText } from "@/components/assessment/math-text"
import { cn } from "@/lib/utils"

const steps = [
  {
    title: "Read the notes",
    text: "Each topic comes with clear notes, worked examples and the traps that cost marks.",
  },
  {
    title: "Practise",
    text: "Answer quizzes and assignments built on the same topics, at your own pace.",
  },
  {
    title: "Review and improve",
    text: "See what you got right, read why, and track your marks across every course.",
  },
]

const features = [
  {
    icon: BookOpen,
    title: "Notes that speak maths",
    text: "Equations are typeset properly, worked answers stay folded until you want them, and notes print cleanly.",
    tint: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    wide: true,
  },
  {
    icon: ListChecks,
    title: "Practice that marks itself",
    text: "Multiple choice, pick-several and matching questions are marked the moment you submit, with an explanation for each.",
    tint: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
  {
    icon: Save,
    title: "Assignments that wait for you",
    text: "Answers save as you go. Leave halfway and carry on later, on any device.",
    tint: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    icon: BarChart3,
    title: "See your progress",
    text: "Every attempt is graded and kept, so you can see your averages and revisit any answer.",
    tint: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
    wide: true,
  },
  {
    icon: ClipboardCheck,
    title: "Built for tutors too",
    text: "Release work when it is ready, grade written answers, and see who has opened each note.",
    tint: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    wide: true,
  },
  {
    icon: Smartphone,
    title: "Works anywhere",
    text: "Made for phones as much as laptops, in light or dark mode.",
    tint: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  },
]

export default async function HomePage() {
  if (await isAuthenticated()) redirect("/dashboard")

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-lg">
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <Link href="/" aria-label="Practice Lab home">
            <Logo />
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Button asChild variant="ghost">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild className="shadow-sm">
              <Link href="/register">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative isolate">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="bg-grid-pattern absolute inset-0" />
            <div className="absolute -top-48 left-1/4 h-[34rem] w-[34rem] rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -right-32 top-24 h-[26rem] w-[26rem] rounded-full bg-secondary/40 blur-3xl dark:bg-secondary/15" />
          </div>

          <div className="container mx-auto grid grid-cols-1 items-center gap-14 px-4 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/80 px-3 py-1 text-sm font-medium text-primary shadow-sm backdrop-blur">
                <Sparkles className="size-4" />
                Notes, practice and feedback in one place
              </span>
              <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
                Learn. Practice. <span className="text-marker">Excel.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground text-pretty sm:text-xl lg:mx-0">
                Study from clear notes, test yourself with practice that marks itself, and see exactly what to
                work on before the exam.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Button asChild size="lg" className="h-12 w-full px-7 text-base shadow-lg shadow-primary/25 sm:w-auto">
                  <Link href="/register">
                    Start learning
                    <ArrowRight className="size-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 w-full px-7 text-base sm:w-auto">
                  <Link href="/sign-in">I have an account</Link>
                </Button>
              </div>
              <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground lg:justify-start">
                {["Sign in with Google", "Works on your phone", "Light and dark mode"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <HeroPreview />
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border/60 bg-card/60 px-4 py-20">
          <div className="container mx-auto max-w-5xl">
            <p className="text-center text-sm font-semibold uppercase tracking-widest text-primary">How it works</p>
            <h2 className="mt-3 text-center text-3xl font-bold tracking-tight sm:text-4xl">Three steps, every topic</h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="relative text-center md:text-left">
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute left-14 right-0 top-6 hidden h-px bg-gradient-to-r from-primary/40 to-transparent md:block"
                    />
                  )}
                  <span className="bg-brand-gradient relative mx-auto flex size-12 items-center justify-center rounded-2xl text-lg font-bold text-white shadow-md md:mx-0">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 py-20 sm:py-24">
          <div className="container mx-auto max-w-6xl">
            <p className="text-center text-sm font-semibold uppercase tracking-widest text-primary">Features</p>
            <h2 className="mt-3 text-center text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Everything you need to succeed
            </h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className={cn(
                    "group rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
                    feature.wide && "lg:col-span-2",
                  )}
                >
                  <span className={cn("flex size-11 items-center justify-center rounded-xl", feature.tint)}>
                    <feature.icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 max-w-prose text-muted-foreground">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-4 pb-20 sm:pb-24">
          <div className="bg-brand-gradient relative container mx-auto max-w-5xl overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-xl sm:px-12">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
            <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-10 size-72 rounded-full bg-secondary/20" />
            <h2 className="relative text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Ready for your next exam?
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-lg text-blue-100">
              Create your account with Google and open your first course in under a minute.
            </p>
            <Button
              asChild
              size="lg"
              className="relative mt-8 h-12 bg-secondary px-8 text-base text-secondary-foreground shadow-lg hover:bg-secondary/90"
            >
              <Link href="/register">
                Get started
                <ArrowRight className="size-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 px-4 py-10">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 sm:flex-row">
          <Logo />
          <nav className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/sign-in" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Get started
            </Link>
          </nav>
          <p className="text-sm text-muted-foreground">&copy; 2026 Practice Lab</p>
        </div>
      </footer>
    </div>
  )
}

// A picture of the app, built from markup: an assignment question, a score and a note.
function HeroPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md select-none lg:max-w-none">
      <div className="relative rounded-2xl border bg-card p-5 shadow-2xl shadow-blue-900/10 sm:p-6">
        <div className="pr-0 sm:pr-24">
          <p className="truncate text-sm font-semibold">Week 1 Part 1: Mathematical Induction</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Assignment · Question 2 of 9
          </p>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[22%] rounded-full bg-primary" />
        </div>
        <p className="mt-5 font-medium">Which line correctly starts the inductive step?</p>
        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-primary/5 px-4 py-3">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-3.5" />
            </span>
            <MathText text="$(2^{k+1} - 1) + 2^{k+1}$" />
          </div>
          <div className="flex items-center gap-3 rounded-xl border px-4 py-3 text-muted-foreground">
            <span className="size-5 shrink-0 rounded-full border-2" />
            <MathText text="$(2^{k} - 1) + 2^{k+1}$" />
          </div>
          <div className="flex items-center gap-3 rounded-xl border px-4 py-3 text-muted-foreground">
            <span className="size-5 shrink-0 rounded-full border-2" />
            <MathText text="$(2^{k+1} - 1) + 2^{k+2}$" />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-end gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
            All answers saved
          </span>
          <span className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground">Next</span>
        </div>
      </div>

      {/* Score card */}
      <div className="animate-float-slow absolute -bottom-10 -left-4 hidden w-48 rounded-2xl border bg-card p-4 shadow-xl sm:block lg:-left-10">
        <div className="flex items-center gap-3">
          <div
            className="flex size-14 shrink-0 items-center justify-center rounded-full"
            style={{ background: "conic-gradient(oklch(0.696 0.17 162.48) 88%, var(--muted) 0)" }}
          >
            <div className="flex size-11 items-center justify-center rounded-full bg-card text-sm font-bold">88%</div>
          </div>
          <div>
            <p className="text-sm font-semibold">Great work!</p>
            <p className="text-xs text-muted-foreground">8 of 9 correct</p>
          </div>
        </div>
      </div>

      {/* Note card */}
      <div className="animate-float-slow absolute -right-3 -top-12 hidden w-56 rounded-2xl border bg-card p-4 shadow-xl [animation-delay:-3.5s] sm:block">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <BookOpen className="size-3.5" />
          Notes · Pigeonhole principle
        </p>
        <div className="mt-2 text-center text-lg">
          <MathText text="$\left\lfloor \frac{n-1}{m} \right\rfloor + 1$" />
        </div>
      </div>
    </div>
  )
}
