"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { CASES, wilson } from "@/components/figures/cases"
import { Slide } from "@/components/figures/controls"
import run from "@/data/figures/trials.json"

/** A recorded run: what is known about each test after n trials, with the slider choosing n. */
export function Trials() {
  const [n, setN] = useState(3)
  return (
    <div>
      <ul role="list" className="space-y-2">
        {run.cases.map((c) => {
          const k = c.passed.slice(0, n).split("1").length - 1
          const [lo, hi] = wilson(k, n)
          return (
            <li key={c.name} className="grid grid-cols-[6.5rem_1fr_2.75rem] items-center gap-3">
              <span className="narrow text-data">{CASES[c.name] ?? c.name}</span>
              <span className="relative block h-[clamp(1.5rem,5cqw,2.5rem)] bg-field" aria-hidden="true">
                <span className="absolute inset-y-0 bg-out transition-[left,width]" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
                <span className="absolute inset-y-0 w-[2px] -translate-x-full bg-ink transition-[left]" style={{ left: `${(k / n) * 100}%` }} />
              </span>
              <span className="narrow text-right text-data">
                {k}/{n}
              </span>
            </li>
          )
        })}
      </ul>
      <div className="control mt-4">
        <Slide label="Trials of each test" text={n} min={1} max={20} value={n} onChange={setN} />
        <p className="narrow text-data text-mute">Green is the 95 percent interval of the true rate, <By day="black" night="white" /> the rate so far.</p>
      </div>
    </div>
  )
}
