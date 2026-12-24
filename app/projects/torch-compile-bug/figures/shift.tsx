"use client"

import data from "@/data/figures/shift.json"

const COLS = data.cols
const ROWS = data.wrong.length

/** the ones of a tensor as flat areas, equal rows in one piece */
function ones(rows: string[]) {
  let d = ""
  for (let y = 0, h = 1; y < rows.length; y += h) {
    h = 1
    while (rows[y + h] === rows[y]) h++
    const bits = [...rows[y]].map((x) => parseInt(x, 16).toString(2).padStart(4, "0")).join("")
    for (const m of bits.matchAll(/1+/g)) d += `M${m.index} ${y}h${m[0].length}v${h}h-${m[0].length}z`
  }
  return d
}

const RIGHT = ones(data.right)
const WRONG = ones(data.wrong)
const box = "block h-auto w-full bg-field"
// a wide screen shows fewer rows of each, so that both are in sight together
const crop = "relative overflow-hidden lg:min-h-0 lg:flex-1 md:[.on-home_&]:aspect-[96/27] lg:[.on-home_&]:flex-none"
// on the home page the two stand side by side, or it would be the largest figure of a small work
const pane = "md:[.on-home_&]:flex-1 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"

function Name({ children, what }: { children: string; what: string }) {
  return (
    <p className="narrow mb-2 flex flex-wrap items-baseline justify-between gap-x-4 text-note">
      <span className="font-semibold">{children}</span>
      <span className="text-mute">{what}</span>
    </p>
  )
}

/**
 * x[1:] = x[:-1].clone() on the tensor of PyTorch issue 197829, run by Python and by torch.compile 2.14.0, on one CPU thread.
 * scripts/figures/shift.py ran both and kept the corner drawn here, one square for each number. The bars
 * come down over the tensor as it was, in the order the compiled loop writes its rows.
 */
export function Shift() {
  return (
    <figure className="fill-room lg:h-[max(var(--room),30rem)] lg:[.on-home_&]:h-auto [.on-home_&]:min-h-0">
      {/* the 22 characters of the program, 0.6 em each, as wide as the figure */}
      <p className="whitespace-pre font-mono text-[length:calc(100cqw/13.2)] leading-none md:[.on-home_&]:text-[length:min(100cqw/13.2,2.25rem)]">x[1:] = x[:-1].clone()</p>
      <div className="mt-5 flex flex-col gap-4 sm:mt-7 sm:gap-5 md:[.on-home_&]:flex-row lg:min-h-0 lg:flex-1">
        <div className={pane}>
          <Name what="every row moves down by one">Python</Name>
          <div className={crop}>
            <svg viewBox={`0 0 ${COLS} ${ROWS}`} shapeRendering="crispEdges" className={box} role="img" aria-label="Random numbers as Python returns them, a green square for each one over 0.5: no row is like another but the first two.">
              <path d={RIGHT} className="fill-out" />
            </svg>
          </div>
        </div>
        <div className={pane}>
          <Name what="the first row, in every row">torch.compile</Name>
          <div className={crop}>
            <svg viewBox={`0 1 ${COLS} ${ROWS}`} shapeRendering="crispEdges" className={box} aria-hidden="true">
              <path d={RIGHT} className="fill-out" />
            </svg>
            <svg
              viewBox={`0 0 ${COLS} ${ROWS}`}
              shapeRendering="crispEdges"
              className={`${box} grow-y absolute inset-x-0 top-0`}
              style={{ transformOrigin: "50% 0", transitionDuration: "1400ms", transitionTimingFunction: "linear" }}
              role="img"
              aria-label="What the compiled program returns: vertical bars, because every row is equal to the first."
            >
              <rect width={COLS} height={ROWS} className="fill-field" />
              <path d={WRONG} className="fill-ink" />
            </svg>
          </div>
        </div>
      </div>
      <figcaption className="narrow mt-3 text-note text-mute">
        One square is one number, coloured if it is over 0.5: a corner of 1,024 x 2,048 random numbers, on one CPU thread with torch 2.14.0. With more threads a few rows are repeated instead of one.
      </figcaption>
    </figure>
  )
}
