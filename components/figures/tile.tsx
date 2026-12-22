"use client"

import { useState } from "react"

export interface Lane {
  title: string
  url: string
  open: boolean
}

const COLS = 79

/** words of each title as bars, for screens too narrow to set 79 characters */
function wordBars(lanes: Lane[], open: boolean): string {
  let d = ""
  lanes.forEach((lane, row) => {
    if (lane.open !== open) return
    for (const m of lane.title.matchAll(/\S+/g)) d += `M${m.index} ${row + 0.2}h${m[0].length - 0.25}v.6h-${m[0].length - 0.25}z`
  })
  return d
}

/** from the end of each line to the end of the longest */
function waitBars(lanes: Lane[]): string {
  return lanes
    .map((l, row) => {
      const w = COLS - l.title.length - 0.5
      return w > 0 ? `M${COLS} ${row}h-${w}v1.02h${w}z` : ""
    })
    .join("")
}

/**
 * Thirty-two lanes of one tile, each reading one line of text a character per step. The lines are
 * real pull request titles, so they end at different steps. Under one exit the short ones keep
 * stepping until the longest is done; with an exit per lane they stop.
 */
export function Tile({ lanes }: { lanes: Lane[] }) {
  const [mode, setMode] = useState<"tile" | "lane">("lane")
  const wait = lanes.reduce((n, l) => n + COLS - l.title.length, 0)
  const total = (COLS * lanes.length).toLocaleString("en-US")
  const open = lanes.filter((l) => l.open).length

  return (
    <div className="tile" data-mode={mode}>
      <div className="tile-body">
        <p className="tile-head text-lead">
          {lanes.length} of my pull requests to LLVM, Triton and PyTorch. {lanes.length - open} landed, <span className="text-mute">the {open} in grey are open</span>.
        </p>

        <div className="tile-figure relative">
          <ol className="tile-lanes hidden md:block" aria-label={`${lanes.length} pull request titles, one per lane`}>
            {lanes.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className={l.open ? "text-mute" : ""}>
                  {l.title}
                  {l.open && <span className="sr-only"> (open)</span>}
                </a>
              </li>
            ))}
          </ol>
          <svg
            viewBox={`0 0 ${COLS} ${lanes.length}`}
            preserveAspectRatio="none"
            className="block h-[20rem] w-full md:hidden"
            role="img"
            aria-label={`${lanes.length} lines of text of different lengths. The space between the end of each line and the end of the longest is the steps a lane runs after its line has ended.`}
          >
            <path d={wordBars(lanes, false)} />
            <path d={wordBars(lanes, true)} className="fill-[#a3a3a3]" />
          </svg>
          <svg
            viewBox={`0 0 ${COLS} ${lanes.length}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path d={waitBars(lanes)} className="fill-field" />
            <path d={waitBars(lanes)} className="tile-wait fill-out" />
          </svg>
        </div>

        <div className="tile-key text-note">
          <p>
            Each title stands for one of the {lanes.length} lanes of a GPU tile, and every lane reads one character per step.
            With one exit, a lane that has finished keeps stepping until the longest is done. Green is the steps that an
            exit per lane removes.
          </p>
          <div role="group" aria-label="Where a lane may leave the loop" className="mt-2 flex flex-wrap gap-x-6">
            {(
              [
                ["tile", "One exit for all"],
                ["lane", "One exit per lane"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
                className={`h-11 border-b-2 ${
                  mode === value ? "border-ink text-ink" : "border-transparent text-mute hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="narrow mt-2 text-mute" aria-live="polite">
            {wait} of {total} character steps {mode === "tile" ? "run after the end of a line" : "no longer run"}
          </p>
        </div>
      </div>
    </div>
  )
}
