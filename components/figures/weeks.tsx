const HOURS = 800
const DAY = 8
const DAYS = 5
const WEEKS = HOURS / (DAY * DAYS)
const GAP = 0.16
const SIDE = 1 - GAP

/** `across` weeks to a row. In a week a day is a column, or a row when it is `lying` */
function Blocks({ across, lying, className }: { across: number; lying?: boolean; className: string }) {
  const [w, h] = lying ? [DAY, DAYS] : [DAYS, DAY]
  // a dashed line for each row of a block: a square for each hour would be 18 KB, sent twice
  let d = ""
  for (let week = 0; week < WEEKS; week++)
    for (let y = 0; y < h; y++) d += `M${(week % across) * (w + 1)} ${+(Math.floor(week / across) * (h + 1) + y + SIDE / 2).toFixed(2)}h${w - GAP}`
  return (
    <svg viewBox={`0 0 ${across * (w + 1) - 1 - GAP} ${(WEEKS / across) * (h + 1) - 1 - GAP}`} className={`h-auto w-full ${className}`} aria-hidden="true">
      <path d={d} className="stroke-[var(--ink-area)]" strokeWidth={SIDE} strokeDasharray={`${SIDE} ${GAP}`} />
    </svg>
  )
}

/** 800 hours, one square each, in weeks of 40: as many as they would be in an office. `large` fills the opening of a page. */
export function Weeks({ large }: { large?: boolean }) {
  return (
    <div role="img" aria-label={`${HOURS} squares, one for each of the first ${HOURS} hours taught since February 2022, in ${WEEKS} blocks of ${DAY * DAYS}.`}>
      <Blocks across={4} lying className="weeks-narrow" />
      <Blocks across={large ? 5 : 10} lying={large} className={`weeks-wide ${large ? "lg:max-w-[calc((var(--room)-3rem)*1.91)]" : ""}`} />
      <p className="narrow mt-3 text-note text-mute">
        A block is {DAY * DAYS} hours, a working week. There are {WEEKS}.
      </p>
    </div>
  )
}
