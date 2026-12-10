import Link from "next/link"
import type { ReactNode } from "react"
import { BookOpen, CheckCircle2, ListChecks, Save } from "lucide-react"
import { Logo } from "@/components/brand/logo"

const points = [
  { icon: BookOpen, text: "Clear notes with worked examples for every topic" },
  { icon: ListChecks, text: "Practice that marks itself and explains each answer" },
  { icon: Save, text: "Assignments save as you go, so you can finish later" },
]

// Sign-in and register pages: a brand panel on wide screens, and the form on the right.
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="bg-brand-gradient relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-secondary/15" />
        <Link href="/" className="relative w-fit" aria-label="Practice Lab home">
          <Logo className="[&_.text-primary]:text-secondary" />
        </Link>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-balance">
            Learn. Practice. Excel.
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map((point) => (
              <li key={point.text} className="flex items-start gap-3 text-blue-50">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <point.icon className="size-5" />
                </span>
                <span className="pt-1.5">{point.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-blue-100">
          <CheckCircle2 className="size-4" />
          Sign in with your Google account. No new password to remember.
        </p>
      </aside>

      <main className="relative isolate flex items-center justify-center px-4 py-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden lg:hidden">
          <div className="bg-grid-pattern absolute inset-0" />
          <div className="absolute -top-40 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        </div>
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <Link href="/" className="mb-8 inline-flex lg:hidden" aria-label="Practice Lab home">
              <Logo size="lg" />
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-muted-foreground">{subtitle}</p>
          </div>
          {children}
          <p className="mt-6 text-center text-sm text-muted-foreground lg:text-left">{footer}</p>
        </div>
      </main>
    </div>
  )
}
