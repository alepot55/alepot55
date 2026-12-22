import { useId } from "react"

export interface Segment {
  n: number
  className: string
}

/**
 * A count drawn as itself: one cell per thing, no bar standing in for it. Cells fill column by
 * column. A pattern paints them, so 14,235 cells cost a handful of path commands.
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
  className?: string
  label: string
}) {
  const id = useId().replace(/:/g, "")
  const total = segments.reduce((s, x) => s + x.n, 0)
  const cols = Math.ceil(total / rows)

  // area covered by cells [a, b) in column-major order, as at most three rectangles
  const area = (a: number, b: number) => {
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

  let at = 0
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} role="img" aria-label={label} className={`block h-auto w-full ${className ?? ""}`}>
      <defs>
        <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
          <rect width={1 - gap} height={1 - gap} fill="#fff" />
        </pattern>
        <mask id={`${id}m`}>
          <rect width={cols} height={rows} fill={`url(#${id})`} />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        {segments.map((s, i) => {
          const d = area(at, at + s.n)
          at += s.n
          return <path key={i} d={d} className={s.className} />
        })}
      </g>
    </svg>
  )
}
