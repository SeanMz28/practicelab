import { EyeOff } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface HiddenStatusBadgeProps {
  hidden: boolean
  className?: string
}

/** Marks a course, assessment or note that students cannot see. */
export function HiddenStatusBadge({ hidden, className }: HiddenStatusBadgeProps) {
  if (!hidden) return null

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 border-slate-300 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
        className,
      )}
      title="Hidden from students"
    >
      <EyeOff className="h-3 w-3" />
      Hidden
    </Badge>
  )
}
