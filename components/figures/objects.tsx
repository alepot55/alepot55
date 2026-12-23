import { Grid } from "@/components/figures/grids"
import { Key } from "@/components/figures/controls"

/** percent of the 351 annotated objects in the tenth of the map with the highest values, at 120 cm: the write-up of the thesis */
const BEFORE = 28
const AFTER = 66
const SIDE = 10

/** cells [a, b) of a square of a hundred, filled column by column from the left */
const cells = (a: number, b: number) =>
  Array.from({ length: b - a }, (_, i) => `M${Math.floor((a + i) / SIDE)} ${(a + i) % SIDE}h1v1h-1z`).join("")
const LINES = Array.from({ length: SIDE - 1 }, (_, i) => `M${i + 1} 0V${SIDE}M0 ${i + 1}H${SIDE}`).join("")

/** Why it is hard, and what came out: the cell a coarse classifier points at, and how many objects in a hundred it finds. */
export function Objects() {
  return (
    <div className="narrow text-note">
      <div className="grid grid-cols-2 gap-x-4 sm:gap-x-10">
        <div role="img" aria-label="A scene of 210 metres in cells of 38.4 metres, the smallest a 120 cm classifier can point at. A typical heap of waste, 7.5 metres wide, is a small corner of one cell.">
          <p className="mb-2">
            <span className="font-semibold">Where it points</span> <span className="text-mute max-sm:block">in 210 metres</span>
          </p>
          <Grid cell={38.4} />
        </div>
        <div role="img" aria-label={`Of 100 objects, ${BEFORE} were found before and ${AFTER} after.`}>
          <p className="mb-2">
            <span className="font-semibold">What it finds</span> <span className="text-mute max-sm:block">of 100 objects</span>
          </p>
          <svg viewBox={`0 0 ${SIDE} ${SIDE}`} className="block h-auto w-full" shapeRendering="crispEdges" aria-hidden="true">
            <rect width={SIDE} height={SIDE} className="fill-field" />
            <path d={cells(0, BEFORE)} className="fill-ink" />
            <path d={cells(BEFORE, AFTER)} className="fill-out" />
            <path d={LINES} className="stroke-paper" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 sm:gap-x-10">
        <Key className="content-start" items={[["bg-ink", "the cell of 38.4 m it points at"], ["bg-out", "a typical heap of waste, 7.5 m wide"]]} />
        <Key className="content-start" items={[["bg-ink", <>{BEFORE} before</>], ["bg-out", <>{AFTER - BEFORE} more after, {AFTER} in all</>]]} />
      </div>
    </div>
  )
}
