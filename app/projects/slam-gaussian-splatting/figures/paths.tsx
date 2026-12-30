"use client"

import { useState } from "react"
import { Key, Slide } from "@/components/figures/controls"
import data from "@/data/figures/camera-paths.json"

// the two paths and the true one, in millimetres from above, with room for the marks at the edges
const VIEW = "-1260 -1290 2860 2740"
const line = (path: number[]) => `M${path.join(" ")}`
const LINE = { strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" } as const
const THIN = "[stroke-width:1.25] sm:[stroke-width:1.75]"
const LAST = data.at.length - 1
const RUNS = [
  ["Without the correction", data.without, "stroke-ink", "text-ink"],
  ["With it", data.with, "stroke-out", "text-out"],
] as const

/**
 * Where the camera went and where the system put it, without and with the correction, and how far apart at one moment. The errors of
 * the note are for fr1-room with every frame in docs/revisits.md of RGBD-3DGS-SLAM, means of three runs: they count the height too.
 */
export function Paths() {
  const [i, setI] = useState(LAST)
  const place = (path: number[]) => ({ cx: path[2 * i], cy: path[2 * i + 1] })
  const was = place(data.truth)
  const seconds = Math.round(data.at[i] / 10)
  return (
    <div className="narrow text-note">
      <div className="grid grid-cols-2 grid-rows-[auto_auto] gap-x-3 gap-y-2 sm:gap-x-8">
        {RUNS.map(([name, run, stroke, tone]) => {
          const found = place(run.path)
          return (
            <div key={name} className="row-span-2 grid grid-rows-subgrid">
              <p className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-x-4">
                <span className="font-semibold">{name}</span>
                <span className="whitespace-nowrap">{run.off[i]} cm off</span>
              </p>
              <svg viewBox={VIEW} className="block w-full bg-field" fill="none" role="img" aria-label={`${name}: the path the system finds over the true one, seen from above. On average over this run it is ${run.error} centimetres off.`}>
                <path d={line(data.truth)} className="stroke-rest [stroke-width:3.5] sm:[stroke-width:6]" {...LINE} />
                {/* an edge, where the path runs over the true one */}
                <path d={line(run.path)} className="stroke-field [stroke-width:2.5] sm:[stroke-width:3.5]" {...LINE} />
                <path d={line(run.path)} className={`${stroke} ${THIN}`} {...LINE} />
                <path d={`M${was.cx} ${was.cy}L${found.cx} ${found.cy}`} className={`stroke-ink ${THIN}`} strokeDasharray="2 4" {...LINE} />
                <circle {...found} className={`[r:52px] sm:[r:34px] fill-current ${tone}`} />
                <circle {...was} className={`stroke-ink [r:84px] sm:[r:58px] ${THIN}`} {...LINE} />
              </svg>
            </div>
          )
        })}
      </div>
      {/* bg-current, for the colours of the lines: at night bg-out and the others are darker */}
      <Key className="mt-4" items={[["bg-current text-rest", "The true path, from a motion capture system"], ["bg-current text-ink", "The path the system finds"], ["bg-current text-out", "The same with the correction"]]} />
      <div className="mt-3">
        <Slide
          label="Into the recording"
          text={`${seconds} s`}
          say={`${seconds} ${seconds === 1 ? "second" : "seconds"}: ${data.without.off[i]} centimetres off without the correction, ${data.with.off[i]} with it`}
          min={0}
          max={LAST}
          value={i}
          onChange={setI}
        />
      </div>
      <p className="mt-1 text-mute">
        An office from above, with both paths as they are when the run ends: the correction also moves the places already passed. The ring is where the camera was. Over three runs the average error,
        height included, is 28.4 centimetres without the correction and 13.8 with it, and each path is the middle run. The recording is fr1-room of the{" "}
        <a href="https://cvg.cit.tum.de/data/datasets/rgbd-dataset" target="_blank" rel="noopener noreferrer" className="link">TUM RGB-D dataset</a>, CC&nbsp;BY&nbsp;4.0.
      </p>
    </div>
  )
}
