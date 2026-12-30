"use client"

import { useState } from "react"
import { Choice, Key, Press } from "@/components/figures/controls"
import data from "@/data/figures/noise.json"

/** the bars go this far on each side, in points of the score: past it they are too low to see */
const REACH = 13
const TRIALS = [
  ["1", "1 trial per task"],
  ["2", "2 trials per task"],
] as const
type Trials = (typeof TRIALS)[number][0]

/** a difference of so many passes, in points of the score */
const points = (passes: number, trials: Trials) => (passes / data.tasks / Number(trials)) * 100
/** how often the second run has so many passes more, in a million pairs. The two sides are the same, so the file has one */
const chance = (passes: number, trials: Trials) => data.chance[trials][Math.abs(passes)]
/** the numbers from one side to the other: -2, -1, 0, 1, 2 */
const across = (reach: number) => Array.from({ length: 2 * reach + 1 }, (_, i) => i - reach)
const isDrop = (passes: number, trials: Trials) => points(passes, trials) <= -2
const sum = (trials: Trials, which: number[]) => which.reduce((all, passes) => all + chance(passes, trials), 0)

const said = (passes: number, trials: Trials) =>
  `This time: ${passes ? `${Math.abs(points(passes, trials)).toFixed(1)} points ${passes < 0 ? "lower" : "higher"}, and nothing changed` : "the same score"}.`

/** The difference between two runs, drawn from the chances. Not the one that is there already, or the press would seem to do nothing. */
function draw(trials: Trials, last: number | null) {
  const all = across(data.chance[trials].length - 1).filter((passes) => passes !== last)
  let left = Math.random() * sum(trials, all)
  return all.find((passes) => (left -= chance(passes, trials)) < 0) ?? 0
}

/** The same agent run twice: how much the score moves with nothing changed. */
export function Noise() {
  const [trials, setTrials] = useState<Trials>("1")
  const [drawn, setDrawn] = useState<number | null>(null)
  const reach = Math.floor((REACH / 100) * data.tasks * Number(trials))
  const bars = across(reach)
  const all = across(data.chance[trials].length - 1)
  const lower = Math.round((sum(trials, all.filter((passes) => isDrop(passes, trials))) / sum(trials, all)) * 100)
  const end = Math.round(points(reach, trials))
  // past the last bar the mark stays under it
  const mark = drawn === null ? null : Math.max(-reach, Math.min(reach, drawn))
  return (
    <div className="narrow text-note">
      <Choice
        label="Trials for each task"
        options={TRIALS}
        value={trials}
        onChange={(t) => {
          setTrials(t)
          setDrawn(null)
        }}
      />
      <p className="mt-5 text-mute">The second score of the same agent, against the first. A taller bar is more frequent.</p>
      <div role="img" aria-label={`The chances are the same on both sides of no change. In ${lower} pairs of runs out of 100 the second is at least 2 points lower.`}>
        <div className="mt-3 flex h-44 items-end gap-px sm:h-64 sm:gap-[2px]" aria-hidden="true">
          {bars.map((passes) => (
            <span key={passes} className={`min-w-0 flex-1 ${isDrop(passes, trials) ? "bg-ink" : "bg-rest"}`} style={{ height: `${(chance(passes, trials) / chance(0, trials)) * 100}%` }} />
          ))}
        </div>
        <div className="flex gap-px border-t border-ink pt-1 sm:gap-[2px]" aria-hidden="true">
          {bars.map((passes) => (
            <span key={passes} className={`h-2 min-w-0 flex-1 ${passes === mark ? "bg-out" : ""}`} />
          ))}
        </div>
        <p className="mt-1 grid grid-cols-3 text-data text-mute" aria-hidden="true">
          <span>{end} points lower</span>
          <span className="text-center">the same</span>
          <span className="text-right">{end} points higher</span>
        </p>
      </div>
      <Key className="mt-3" items={[["bg-ink", `At least 2 points lower: ${lower} times in 100`]]} />
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Press onClick={() => setDrawn(draw(trials, drawn))}>Run it twice</Press>
        <p className="grid max-sm:basis-full" aria-live="polite" aria-atomic="true">
          {/* the longest answer keeps the place of the others */}
          <span className="invisible [grid-area:1/1]" aria-hidden="true">
            {said(reach, trials)}
          </span>
          <span className="[grid-area:1/1]">{drawn !== null && said(drawn, trials)}</span>
        </p>
      </div>
      <p className="mt-3 text-mute">
        From the public trials of {data.systems} systems on the {data.tasks} tasks of Terminal-Bench 2.0, five for each task. Two runs of a system take different ones, so nothing changes between them.
      </p>
    </div>
  )
}
