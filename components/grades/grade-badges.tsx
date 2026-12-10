import { AlertCircle, CheckCircle2, Circle, Clock, PencilLine } from "lucide-react"
import { cn } from "@/lib/utils"
import { STATUS_LABEL, type GradeStatus } from "@/lib/grades"

// A score in a coloured box: green from 75%, amber from 50%, red below; grey while it is being marked.
export function scoreTone(score: number | null) {
  if (score === null) return "bg-muted text-muted-foreground"
  if (score >= 75) return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
  if (score >= 50) return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
  return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
}

export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold tabular-nums",
        scoreTone(score),
        className,
      )}
      title={score === null ? "Waiting to be marked" : `Score: ${score}%`}
    >
      {score === null ? "…" : `${score}%`}
    </span>
  )
}

const STATUS_STYLE: Record<GradeStatus, { icon: typeof Circle; className: string }> = {
  graded: {
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  pending: { icon: Clock, className: "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400" },
  "in-progress": { icon: PencilLine, className: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400" },
  overdue: { icon: AlertCircle, className: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400" },
  "not-started": { icon: Circle, className: "bg-muted text-muted-foreground" },
}

export function StatusPill({ status, className }: { status: GradeStatus; className?: string }) {
  const { icon: Icon, className: tone } = STATUS_STYLE[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone,
        className,
      )}
    >
      <Icon className="size-3.5" />
      {STATUS_LABEL[status]}
    </span>
  )
}
