import type { Shape, Tone } from "@/lib/list-figures"

const FILL: Record<Tone, string> = { field: "fill-field", line: "fill-line", ink: "fill-ink", out: "fill-out", out1: "fill-out-1", out2: "fill-out-2", out4: "fill-out-4" }

/** A figure of the list as a drawing that does not move. */
export function Shapes({ shape: { box, layers }, className = "" }: { shape: Shape; className?: string }) {
  const gap = box[0] * 0.006
  return (
    <svg viewBox={`0 0 ${box[0]} ${box[1]}`} className={`block h-auto w-full ${className}`}>
      {layers.map((l) => (
        <path key={l.tone} className={FILL[l.tone]} d={l.cells.map(([x, y, w, h]) => `M${+x.toFixed(2)} ${+y.toFixed(2)}h${+(w - gap).toFixed(2)}v${+(h - gap).toFixed(2)}h-${+(w - gap).toFixed(2)}z`).join("")} />
      ))}
    </svg>
  )
}
