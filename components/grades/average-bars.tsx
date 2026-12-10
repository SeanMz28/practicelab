export interface AverageBarRow {
  id: string
  label: string
  sublabel: string
  average: number
}

// Average score per group (course, assessment or student) as horizontal bars on a 0–100 scale.
// One measure, so one colour; each bar carries its value at the tip, so no axis is needed.
export function AverageBars({ rows }: { rows: AverageBarRow[] }) {
  return (
    <ul className="space-y-1">
      {rows.map((row) => (
        <li
          key={row.id}
          className="group grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/60 sm:grid-cols-[minmax(0,14rem)_1fr]"
          title={`${row.label}: ${row.average}% average (${row.sublabel})`}
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{row.label}</p>
            <p className="truncate text-xs text-muted-foreground">{row.sublabel}</p>
          </div>
          {/* The right padding leaves room for the value when a bar reaches 100%. */}
          <div className="flex items-center gap-2 pr-11">
            <div
              className="h-4 min-w-1 shrink-0 rounded-r-[4px] bg-chart-score transition-opacity group-hover:opacity-85"
              style={{ width: `${row.average}%` }}
            />
            <span className="-mr-11 text-sm font-semibold tabular-nums">{row.average}%</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
