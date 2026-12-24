"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"
import { commas } from "@/lib/site"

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
  const total = commas(COLS * lanes.length)

  return (
    <div className="tile" data-mode={mode}>
      <div className="tile-figure relative">
        <ol className="tile-lanes" aria-label={`${lanes.length} pull request titles, one per lane`}>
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
          className="tile-bars h-[20rem] w-full"
          role="img"
          aria-label={`${lanes.length} lines of text of different lengths. The space between the end of each line and the end of the longest is the steps a lane runs after its line has ended.`}
        >
          <path d={wordBars(lanes, false)} className="fill-ink" />
          <path d={wordBars(lanes, true)} className="fill-rest" />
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

      <div className="mt-3 text-note">
        <Choice
          label="Where a lane may leave the loop"
          value={mode}
          onChange={setMode}
          options={[
            ["tile", "One exit for all"],
            ["lane", "One exit per lane"],
          ]}
        />
        <p className="narrow mt-3 min-h-[5.8em] text-mute sm:min-h-[2.9em]" aria-live="polite">
          {mode === "tile"
            ? `${wait} of ${total} steps belong to lanes that have already finished, in green.`
            : `Finished lanes are out. The warp still takes ${COLS} steps, without asking all ${lanes.length} lanes at each one.`}{" "}
          Each row stands for a lane: the title of a pull request of mine, read a character at a time.
        </p>
      </div>
    </div>
  )
}
