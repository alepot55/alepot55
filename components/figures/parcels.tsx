import { commas } from "@/lib/site"

/** The land registry of the province of Viterbo: data/figures/viterbo.json, components/figures/viterbo.tsx. */
const ALL = 677534
/** in a category the law opens, of which a constraint excludes some and the rest is ranked */
const OPEN = 49366
const OUT = 3638
const LEFT = OPEN - OUT
/** parcels in a square, and squares in a row of what comes out */
const EACH = 1000
const WIDE = 10
/** rows of what comes out, and how many of them go down past the edge of the wall */
const DEEP = Math.ceil(LEFT / EACH / WIDE)
const DROP = DEEP - 1

const n = (v: number) => +v.toFixed(3)
const grid = (w: number, h: number) =>
  Array.from({ length: w - 1 }, (_, i) => `M${i + 1} 0V${h}`).join("") + Array.from({ length: h - 1 }, (_, i) => `M0 ${i + 1}H${w}`).join("")

/**
 * The registry in rows of `cols` squares, the first one short. What comes out is gone from the corner, and
 * the squares a constraint keeps back stand at the edge of the hole.
 */
function Wall({ cols, className }: { cols: number; className: string }) {
  const rows = Math.ceil(ALL / EACH / cols)
  const first = cols * rows - ALL / EACH
  const top = rows - DEEP
  /** the row of the hole that is not whole */
  const out = cols - ((LEFT / EACH) % WIDE)
  const kept = out - OUT / EACH
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} className={`h-auto w-full ${className}`} shapeRendering="crispEdges" aria-hidden="true">
      <path className="fill-wall" d={`M${n(first)} 0H${cols}V${top}H${n(out)}v1H${cols - WIDE}V${rows}H0V1H${n(first)}z`} />
      <path className="fill-[var(--rest)]" d={`M${n(kept)} ${top}H${n(out)}v1H${n(kept)}z`} />
      <path className="stroke-paper [stroke-width:var(--gap)]" vectorEffect="non-scaling-stroke" d={grid(cols, rows)} />
    </svg>
  )
}

/**
 * Every parcel of the province, a thousand to a square: the wall is what goes in, and what the law leaves
 * comes out of its corner once, when it is in sight. The height is set by the stylesheet alone, so an address with an anchor
 * further down lands in the right place, and paper shows the same figure.
 */
export function Parcels() {
  return (
    <div className="parcels">
      <div
        role="img"
        aria-label={`The ${commas(ALL)} parcels of the province of Viterbo, ${commas(EACH)} to a square. ${commas(ALL - OPEN)} are in no category the law opens to solar plants, a constraint excludes ${commas(OUT)} more, and ${commas(LEFT)} come out.`}
      >
        <Wall cols={24} className="block sm:hidden" />
        <Wall cols={32} className="hidden sm:block lg:hidden" />
        <Wall cols={44} className="hidden lg:block xl:hidden" />
        <Wall cols={54} className="hidden xl:block" />
      </div>
      <div className="figure parcels-out" aria-hidden="true">
        <svg viewBox={`0 0 ${WIDE} ${DEEP}`} className="drop block h-auto w-full" shapeRendering="crispEdges">
          <path className="fill-out" d={`M${n(WIDE - ((LEFT / EACH) % WIDE))} 0H${WIDE}V${DEEP}H0V1H${n(WIDE - ((LEFT / EACH) % WIDE))}z`} />
          <path className="stroke-paper [stroke-width:var(--gap)]" vectorEffect="non-scaling-stroke" d={grid(WIDE, DEEP)} />
        </svg>
      </div>
      {/* it stays under the bar while the wall goes by */}
      <div className="parcels-in" aria-hidden="true">
        <p className="narrow">
          <span className="strip text-lead lg:text-work">
            <span>
              <b className="font-semibold">{commas(ALL)}</b> parcels go in
            </span>
          </span>
          <span className="strip text-note lg:text-body">
            <span>One square is {commas(EACH)}</span>
          </span>
        </p>
      </div>
      <div className="parcels-foot narrow">
        <p className="max-w-[46rem] text-note text-mute">
          {commas(ALL - OPEN)} are in no category the law opens to solar plants. The lighter squares are {commas(OUT)} more, which a constraint excludes.
        </p>
        <p className="whitespace-nowrap text-lead leading-tight lg:text-work" aria-hidden="true">
          <b className="font-semibold">{commas(LEFT)}</b> come out
        </p>
      </div>
    </div>
  )
}
