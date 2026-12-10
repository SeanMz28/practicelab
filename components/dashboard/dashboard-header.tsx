"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, ClipboardCheck, Eye, LayoutDashboard, BarChart3, BookOpen, Users } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useEffect, type ReactNode } from "react"
import { useConvexAuth, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth-client"
import { useViewMode } from "@/hooks/use-view-mode"
import { ThemeRadioItems } from "@/components/theme-toggle"
import { Logo } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

export function DashboardHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth()
  const me = useQuery(api.users.me)
  const isTutor = me?.role === "tutor"
  const [viewMode, setViewMode] = useViewMode(isTutor)
  const showTutorView = isTutor && viewMode === "tutor"
  const pendingAttempts = useQuery(
    api.attempts.listByStatus,
    showTutorView ? { status: "pending" } : "skip",
  )
  const pendingCount = pendingAttempts?.length ?? 0

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) router.replace("/sign-in")
  }, [isAuthenticated, isAuthLoading, router])

  const handleSignOut = async () => {
    await authClient.signOut()
    router.push("/")
  }

  // Switching view keeps the current page. Only tutor pages have no student version, so
  // switching to student view there goes to the course page (from Manage) or the dashboard.
  const handleToggleView = () => {
    const next = showTutorView ? "student" : "tutor"
    setViewMode(next)
    if (next === "student" && (pathname === "/tutor" || pathname.startsWith("/tutor/"))) {
      const managedCourse = pathname.match(/^\/tutor\/courses\/([^/]+)\/manage/)
      router.push(managedCourse ? `/courses/${managedCourse[1]}` : "/dashboard")
    }
  }

  if (isAuthLoading || !isAuthenticated || !me) return null

  // A nav link styled as a pill; the current page gets a tinted background.
  const navLink = (href: string, label: string, Icon: typeof BookOpen, active: boolean, extra?: ReactNode) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors sm:px-4",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4" />
      <span className="sr-only sm:not-sr-only">{label}</span>
      {extra}
    </Link>
  )

  const displayName = me.username || me.name || me.email
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-3">
        <Link href={showTutorView ? "/tutor/grading" : "/dashboard"} aria-label="Practice Lab home">
          <Logo compactOnMobile />
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {showTutorView ? (
            <>
              {navLink("/tutor/courses", "Courses", BookOpen, pathname.startsWith("/tutor/courses"))}
              {navLink(
                "/tutor/grading",
                "Grading",
                ClipboardCheck,
                pathname.startsWith("/tutor/grading"),
                pendingCount > 0 && (
                  <Badge variant="destructive" className="flex h-5 min-w-5 items-center justify-center px-1.5 py-0">
                    {pendingCount}
                  </Badge>
                ),
              )}
              {navLink("/tutor/students", "Students", Users, pathname.startsWith("/tutor/students"))}
            </>
          ) : (
            <>
              {navLink("/dashboard", "Dashboard", LayoutDashboard, pathname === "/dashboard")}
              {navLink("/grades", "Grades", BarChart3, pathname === "/grades")}
            </>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative ml-1 h-10 w-10 rounded-full" aria-label="Account menu">
                <Avatar className="ring-2 ring-primary/15">
                  <AvatarFallback className="bg-brand-gradient font-semibold text-white">{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{displayName}</p>
                  <p className="text-xs text-muted-foreground">{me.email}</p>
                  <Badge variant="outline" className="w-fit mt-1">
                    {isTutor ? "Tutor" : "Student"}
                  </Badge>
                </div>
              </DropdownMenuLabel>
              {isTutor && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleToggleView}>
                    <Eye className="mr-2 h-4 w-4" />
                    Switch to {showTutorView ? "Student" : "Tutor"} View
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Theme</DropdownMenuLabel>
              <ThemeRadioItems />
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>
    </header>
  )
}
