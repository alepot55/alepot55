import run from "@/data/figures/faults.json"

const SIDE = 0.8
const FOUND = run.tried - run.missed

/** the squares from one place to another, a stretch of each row as one dashed line */
const squares = (from: number, to: number, cols: number) => {
  let d = ""
  for (let row = Math.floor(from / cols); row * cols < to; row++) {
    const [a, b] = [Math.max(from, row * cols) % cols, Math.min(to, (row + 1) * cols) - row * cols]
    d += `M${a} ${row + SIDE / 2}H${b - 1 + SIDE}`
  }
  return d
}

/**
 * The wrong lines of Java of benchmarks/seeded.py, one square each: the ones that 10,000 random inputs find, then the ones that only
 * verify-cbl finds. At 31 to a row the last row is full. benchmarks/results/seeded.json in its repository, 30 December 2026.
 */
export function Faults({ cols = 31 }: { cols?: number }) {
  return (
    <div className="narrow">
      <svg
        viewBox={`0 0 ${cols - 1 + SIDE} ${Math.ceil(run.tried / cols) - 1 + SIDE}`}
        className="wipe block h-auto w-full"
        role="img"
        aria-label={`${run.tried} wrong lines of Java, one square each. 10,000 random tests find ${FOUND} of them. The other ${run.missed} are found by verify-cbl only.`}
      >
        <g strokeWidth={SIDE} strokeDasharray={`${SIDE} ${1 - SIDE}`}>
          <path d={squares(0, FOUND, cols)} className="stroke-[var(--rest-area)]" />
          <path d={squares(FOUND, run.tried, cols)} className="stroke-[var(--out)]" />
        </g>
      </svg>
      <p className="mt-2 flex flex-wrap justify-between gap-x-6 text-note">
        <span>
          <b className="font-semibold">{FOUND}</b> found by 10,000 random tests
        </span>
        <span className="text-out">
          <b className="font-semibold">{run.missed}</b> found by verify-cbl only
        </span>
      </p>
    </div>
  )
}
