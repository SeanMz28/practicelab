import { GraduationCap } from "lucide-react"
import { cn } from "@/lib/utils"

// The Practice Lab mark and wordmark, shared by the landing page, app header and sign-in pages.
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-brand-gradient relative flex size-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md shadow-blue-900/20 ring-1 ring-white/20",
        className,
      )}
    >
      <GraduationCap className="size-5" />
      <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-secondary ring-2 ring-background" />
    </span>
  )
}

export function Logo({
  className,
  size = "md",
  compactOnMobile = false,
}: {
  className?: string
  size?: "md" | "lg"
  /** Show only the mark on phones, to leave room for navigation. */
  compactOnMobile?: boolean
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={size === "lg" ? "size-11 [&>svg]:size-6" : undefined} />
      <span className={cn("font-bold tracking-tight", size === "lg" ? "text-2xl" : "text-xl", compactOnMobile && "hidden sm:inline")}>
        Practice<span className="text-primary"> Lab</span>
      </span>
    </span>
  )
}
