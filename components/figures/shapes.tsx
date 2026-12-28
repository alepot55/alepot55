/** what a cell is painted with: a colour of the page, or for the map a step of `out` */
export type Tone = "field" | "line" | "ink" | "out" | "out1" | "out2" | "out4"
export type Cell = [x: number, y: number, w: number, h: number]

/** a figure as flat cells, in units of its box. `gap` is the paper between two cells, in pixels. */
export interface Shape {
  box: [w: number, h: number]
  gap: number
  /** it fills its place, and a mark is never shorter than this many pixels: a line of one day can still be seen */
  stretch?: number
  /** `still` stays in place while the other cells move, and `lines` are drawn as thin as a pixel, whatever the size is. `last` lands last, on top of the others. */
  layers: { tone: Tone; cells: Cell[]; still?: boolean; lines?: boolean; last?: boolean }[]
}

const FILL: Record<Tone, string> = { field: "fill-field", line: "fill-line", ink: "fill-ink", out: "fill-out", out1: "fill-out-1", out2: "fill-out-2", out4: "fill-out-4" }

/** A figure made of cells as a drawing that does not move. */
export function Shapes({ shape: { box, stretch, layers }, className = "" }: { shape: Shape; className?: string }) {
  const gap = stretch ? 0 : box[0] * 0.006
  return (
    // the last gap is outside, so the last cell ends where the page does
    <svg viewBox={`0 0 ${box[0] - gap} ${box[1] - gap}`} preserveAspectRatio={stretch ? "none" : undefined} className={`block w-full ${stretch ? "aspect-[3/2]" : "h-auto"} ${className}`}>
      {layers.map((l) => l.lines ? (
        <path key={l.tone} className="stroke-line" vectorEffect="non-scaling-stroke" d={l.cells.map(([x, y, w, h]) => `M${+x.toFixed(2)} ${+y.toFixed(2)}l${+w.toFixed(2)} ${+h.toFixed(2)}`).join("")} />
      ) : (
        <path key={l.tone} className={FILL[l.tone]} d={l.cells.map(([x, y, w, h]) => `M${+x.toFixed(2)} ${+y.toFixed(2)}h${+(w - gap).toFixed(2)}v${+(h - gap).toFixed(2)}h-${+(w - gap).toFixed(2)}z`).join("")} />
      ))}
    </svg>
  )
}
