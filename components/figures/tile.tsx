"use client"

import { useState } from "react"

export interface Lane {
  title: string
  url: string
}

const COLS = 79

/** words of each title as bars, for screens too narrow to set 79 characters */
function wordBars(lanes: Lane[]): string {
  let d = ""
  lanes.forEach((lane, row) => {
    for (const m of lane.title.matchAll(/\S+/g)) d += `M${m.index} ${row + 0.2}h${m[0].length - 0.25}v.6h-${m[0].length - 0.25}z`
  })
  return d
}

function idleBars(lanes: Lane[]): string {
  return lanes
    .map((l, row) => {
      const w = COLS - l.title.length - 0.5
      return w > 0 ? `M${COLS} ${row}h-${w}v1.02h${w}z` : ""
    })
    .join("")
}

/**
 * Thirty-two lanes of one tile, each reading one line of text a character per step. The lines are
 * real pull request titles, so they end at different steps. Under one exit the short ones wait
 * for the longest; with an exit per lane the wait is given back.
 */
export function Tile({ lanes }: { lanes: Lane[] }) {
  const [mode, setMode] = useState<"tile" | "lane">("lane")
  const [play, setPlay] = useState(true)
  const [run, setRun] = useState(0)
  const idle = lanes.reduce((n, l) => n + COLS - l.title.length, 0)
  const total = COLS * lanes.length

  const show = (next: "tile" | "lane") => {
    setPlay(false)
    setMode(next)
  }

  return (
    <div className="tile" data-mode={mode} data-play={play}>
      <div key={run}>
        <ol className="tile-lanes tile-sweep hidden md:block" aria-label="32 pull request titles, one per lane">
          {lanes.map((l) => (
            <li key={l.url} className="tile-lane">
              <a href={l.url} target="_blank" rel="noopener noreferrer">
                {l.title}
              </a>
              {l.title.length < COLS && <span className="tile-idle" style={{ left: `${l.title.length + 0.5}ch` }} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <svg
          viewBox={`0 0 ${COLS} ${lanes.length}`}
          preserveAspectRatio="none"
          className="tile-sweep block h-[24rem] w-full md:hidden"
          role="img"
          aria-label="32 lanes of text of different lengths. The space between the end of each line and the end of the longest is the time a lane waits."
        >
          <path d={idleBars(lanes)} className="tile-idle" style={{ position: "static" }} />
          <path d={wordBars(lanes)} />
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 text-note">
        <div role="group" aria-label="Where a lane may leave the loop" className="flex gap-x-6">
          {(
            [
              ["tile", "One exit for the tile"],
              ["lane", "One exit per lane"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => show(value)}
              className={`h-11 border-b-2 ${
                mode === value ? "border-ink text-ink" : "border-transparent text-mute hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setMode("lane")
            setPlay(true)
            setRun(run + 1)
          }}
          className="h-11 text-mute hover:text-ink"
        >
          Run again
        </button>
        <p className="narrow w-full text-mute md:ml-auto md:w-auto" aria-live="polite">
          {mode === "tile"
            ? `${idle} of ${total.toLocaleString("en-US")} steps are lanes waiting for the longest line`
            : `${idle} of ${total.toLocaleString("en-US")} steps given back`}
        </p>
      </div>
    </div>
  )
}
