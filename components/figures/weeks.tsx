const HOURS = 800
const DAY = 8
const DAYS = 5
const WEEKS = HOURS / (DAY * DAYS)
const GAP = 0.16

/** `across` weeks to a row. In a week a day is a column, or a row when it is `lying` */
function Blocks({ across, lying, className }: { across: number; lying?: boolean; className: string }) {
  const [w, h] = lying ? [DAY, DAYS] : [DAYS, DAY]
  const side = 1 - GAP
  let d = ""
  for (let week = 0; week < WEEKS; week++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) d += `M${(week % across) * (w + 1) + x} ${Math.floor(week / across) * (h + 1) + y}h${side}v${side}h-${side}z`
  return (
    <svg viewBox={`0 0 ${across * (w + 1) - 1 - GAP} ${(WEEKS / across) * (h + 1) - 1 - GAP}`} className={`h-auto w-full ${className}`} aria-hidden="true">
      <path d={d} className="fill-ink" />
    </svg>
  )
}

/** 800 hours, one square each, in weeks of 40: as many as they would be in an office. */
export function Weeks() {
  return (
    <div role="img" aria-label={`${HOURS} squares, one for each of the first ${HOURS} hours taught since February 2022, in ${WEEKS} blocks of ${DAY * DAYS}.`}>
      <Blocks across={4} lying className="weeks-narrow" />
      <Blocks across={10} className="weeks-wide" />
      <p className="narrow mt-3 text-note text-mute">
        A block is a working week, {DAYS} days of {DAY} hours, and there are {WEEKS}.
      </p>
    </div>
  )
}
