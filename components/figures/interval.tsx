"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { wilson } from "@/components/figures/cases"
import { Slide } from "@/components/figures/controls"

const percent = (v: number) => Math.round(v * 100)

/** The interval agentrial would report for any count. */
export function Interval() {
  const [n, setN] = useState(20)
  const [failed, setFailed] = useState(0)
  const passed = n - Math.min(failed, n)
  const [lo, hi] = wilson(passed, n)
  return (
    <div>
      <div className="relative h-20 bg-field sm:h-24" aria-hidden="true">
        <span className="absolute inset-y-0 bg-out transition-[left,width] duration-150" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
        <span className="absolute inset-y-0 w-[2px] -translate-x-full bg-ink transition-[left] duration-150" style={{ left: `${(passed / n) * 100}%` }} />
      </div>
      <p className="narrow mt-2 flex justify-between text-data text-mute" aria-hidden="true">
        <span>0 percent</span>
        <span>50</span>
        <span>100</span>
      </p>
      <p className="mt-4 text-lead" aria-live="polite">
        {passed} of {n} passed: the true rate is between {percent(lo)} and {percent(hi)} percent.
      </p>
      <div className="mt-3">
        <Slide label="Trials" text={n} min={1} max={200} value={n} onChange={setN} />
        <Slide label="Of which failed" text={Math.min(failed, n)} min={0} max={20} value={failed} onChange={setFailed} />
      </div>
      <p className="narrow mt-1 text-note text-mute">Green is the 95 percent interval, <By day="black" night="white" /> the rate that was measured.</p>
    </div>
  )
}
