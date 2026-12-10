import { cn } from "@/lib/utils"
import { STATUS_LABEL, STATUS_ORDER, type GradeStatus } from "@/lib/grades"

// Fill colour of each part of the bar; "Not started" is the empty track.
const SWATCH: Record<GradeStatus, string> = {
  graded: "bg-status-done",
  pending: "bg-status-waiting",
  "in-progress": "bg-status-progress",
  overdue: "bg-status-overdue",
  "not-started": "bg-muted-foreground/20",
}

// How many assessments are in each state: a headline share, a thin bar split into the states,
// and a legend that names each part with its count (so nothing relies on colour alone).
export function StatusBreakdown({
  counts,
  total,
  submitted,
}: {
  counts: Record<GradeStatus, number>
  total: number
  submitted: number
}) {
  const share = total > 0 ? Math.round((submitted / total) * 100) : 0
  const parts = STATUS_ORDER.filter((status) => counts[status] > 0)

  return (
    <div>
      <p className="text-4xl font-bold tracking-tight">{share}%</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {submitted} of {total} assessment{total === 1 ? "" : "s"} submitted
      </p>

      <div
        className="mt-5 flex h-2 gap-[2px] overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={parts.map((status) => `${STATUS_LABEL[status]}: ${counts[status]}`).join(", ")}
      >
        {parts.map((status) => (
          <div
            key={status}
            className={cn("h-full", SWATCH[status])}
            style={{ flexGrow: counts[status], flexBasis: 0 }}
            title={`${STATUS_LABEL[status]}: ${counts[status]}`}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-2.5 text-sm">
        {STATUS_ORDER.map((status) => (
          <li key={status} className={cn("flex items-center gap-2.5", counts[status] === 0 && "opacity-50")}>
            <span className={cn("size-2.5 shrink-0 rounded-[3px]", SWATCH[status])} />
            <span className="flex-1 text-muted-foreground">{STATUS_LABEL[status]}</span>
            <span className="font-semibold tabular-nums">{counts[status]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
