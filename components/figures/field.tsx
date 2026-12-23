import { useId } from "react"

export interface Segment {
  n: number
  className: string
}

/** the area of cells [a, b) in column-major order, as at most three rectangles */
export function area(a: number, b: number, rows: number): string {
  if (a >= b) return ""
  const ca = Math.floor(a / rows)
  const cb = Math.floor(b / rows)
  const ra = a % rows
  const rb = b % rows
  if (ca === cb) return `M${ca} ${ra}h1v${rb - ra}h-1z`
  let d = ""
  let from = ca
  if (ra > 0) {
    d += `M${ca} ${ra}h1V${rows}h-1z`
    from = ca + 1
  }
  if (cb > from) d += `M${from} 0h${cb - from}V${rows}h-${cb - from}z`
  if (rb > 0) d += `M${cb} 0h1v${rb}h-1z`
  return d
}

/**
 * One cell per item, filled column by column. The cells are a mask pattern, so each segment is one
 * path.
 */
export function Field({
  segments,
  rows,
  gap = 0.24,
  className,
  label,
}: {
  segments: Segment[]
  rows: number
  gap?: number
  /** sets the display too */
  className?: string
  label: string
}) {
  const id = useId().replace(/:/g, "")
  const total = segments.reduce((s, x) => s + x.n, 0)
  const cols = Math.ceil(total / rows)

  let at = 0
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} role="img" aria-label={label} className={`wipe h-auto w-full ${className ?? "block"}`}>
      <defs>
        <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
          <rect width={1 - gap} height={1 - gap} />
        </pattern>
        <mask id={`${id}m`} style={{ maskType: "alpha" }}>
          <rect width={cols} height={rows} fill={`url(#${id})`} />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        {segments.map((s, i) => {
          const d = area(at, at + s.n, rows)
          at += s.n
          return <path key={i} d={d} className={s.className} />
        })}
      </g>
    </svg>
  )
}
