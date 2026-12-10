import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// A headline number with a label, a tinted icon and one line of detail under it.
export function StatTile({
  icon: Icon,
  tint,
  label,
  value,
  detail,
}: {
  icon: LucideIcon
  tint: string
  label: string
  value: string
  detail: ReactNode
}) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-2.5">
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", tint)}>
          <Icon className="size-4" />
        </span>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      <div className="mt-1 text-xs text-muted-foreground">{detail}</div>
    </div>
  )
}
