"use client"

import { useEffect, useRef, useState } from "react"

export interface TrendPoint {
  id: string
  score: number
  title: string
  detail: string
}

const HEIGHT = 220
const MARGIN = { top: 18, right: 44, bottom: 30, left: 34 }
const GRID = [0, 25, 50, 75, 100]

// Every marked submission, oldest to newest, as a line. One series, so no legend: the card title
// says what is plotted. Hover, touch or the arrow keys show a submission's score and name; the
// assessment list below the chart holds every value too.
export function ScoreTrendChart({ points, firstLabel, lastLabel }: { points: TrendPoint[]; firstLabel?: string; lastLabel?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const element = wrapRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const innerW = Math.max(0, width - MARGIN.left - MARGIN.right)
  const innerH = HEIGHT - MARGIN.top - MARGIN.bottom
  const x = (index: number) =>
    points.length === 1 ? MARGIN.left + innerW / 2 : MARGIN.left + (index / (points.length - 1)) * innerW
  const y = (score: number) => MARGIN.top + (1 - score / 100) * innerH
  const baseline = y(0)

  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(point.score)}`).join(" ")
  const area =
    points.length > 1 ? `${line} L${x(points.length - 1)},${baseline} L${x(0)},${baseline} Z` : ""

  const nearest = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect || points.length === 0) return null
    if (points.length === 1) return 0
    const ratio = (clientX - rect.left - MARGIN.left) / innerW
    return Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1))))
  }

  const last = points.length - 1
  const activePoint = active !== null ? points[active] : null
  const summary =
    points.length > 0
      ? `Scores over time: ${points.length} marked submission${points.length === 1 ? "" : "s"}, from ${points[0].score}% to ${points[last].score}%.`
      : "No marked submissions yet."

  return (
    <div ref={wrapRef} className="relative w-full select-none" style={{ height: HEIGHT }}>
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={summary}
          tabIndex={points.length > 0 ? 0 : -1}
          className="block touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onPointerMove={(event) => setActive(nearest(event.clientX))}
          onPointerDown={(event) => setActive(nearest(event.clientX))}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(last)}
          onBlur={() => setActive(null)}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") setActive((index) => Math.max(0, (index ?? last) - 1))
            else if (event.key === "ArrowRight") setActive((index) => Math.min(last, (index ?? last) + 1))
            else return
            event.preventDefault()
          }}
        >
          {GRID.map((value) => (
            <g key={value}>
              <line
                x1={MARGIN.left}
                x2={width - MARGIN.right + 12}
                y1={y(value)}
                y2={y(value)}
                className="stroke-border"
                strokeWidth={1}
                shapeRendering="crispEdges"
              />
              <text
                x={MARGIN.left - 8}
                y={y(value)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted-foreground text-[11px] tabular-nums"
              >
                {value}
              </text>
            </g>
          ))}

          {points.length > 1 && firstLabel && (
            <text x={x(0)} y={HEIGHT - 8} textAnchor="start" className="fill-muted-foreground text-[11px]">
              {firstLabel}
            </text>
          )}
          {lastLabel && (
            <text
              x={x(last)}
              y={HEIGHT - 8}
              textAnchor={points.length > 1 ? "end" : "middle"}
              className="fill-muted-foreground text-[11px]"
            >
              {lastLabel}
            </text>
          )}

          {area && <path d={area} className="fill-chart-score" fillOpacity={0.1} />}
          {points.length > 1 && (
            <path
              d={line}
              fill="none"
              className="stroke-chart-score"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {active !== null && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1={MARGIN.top}
              y2={baseline}
              className="stroke-muted-foreground/50"
              strokeWidth={1}
              shapeRendering="crispEdges"
            />
          )}

          {points.map((point, index) => (
            <circle
              key={point.id}
              cx={x(index)}
              cy={y(point.score)}
              r={index === active ? 6 : 4}
              className="fill-chart-score stroke-card"
              strokeWidth={2}
            />
          ))}

          {/* The latest score, labelled at the end of the line. */}
          {points.length > 0 && (
            <text
              x={x(last) + 10}
              y={y(points[last].score)}
              dy="0.32em"
              className="fill-foreground text-xs font-semibold tabular-nums"
            >
              {points[last].score}%
            </text>
          )}
        </svg>
      )}

      {activePoint && active !== null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 w-max max-w-56 rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-lg"
          style={{
            left: Math.min(Math.max(x(active), 90), width - 90),
            // Above the point, or below it when a high score leaves no room above.
            ...(y(activePoint.score) < 80
              ? { top: y(activePoint.score) + 14, transform: "translate(-50%, 0)" }
              : { top: y(activePoint.score) - 12, transform: "translate(-50%, -100%)" }),
          }}
        >
          <p className="text-base font-bold tabular-nums">{activePoint.score}%</p>
          <p className="truncate text-xs font-medium">{activePoint.title}</p>
          <p className="text-xs text-muted-foreground">{activePoint.detail}</p>
        </div>
      )}
    </div>
  )
}
