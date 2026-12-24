"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Slide } from "@/components/figures/controls"
import { commas } from "@/lib/site"
import { AGENTS, STEPS, Strip } from "./strips"

/** The two market makers on the same market, with a line at one step that the reader moves. */
export function Run() {
  const [step, setStep] = useState(3000)
  return (
    <div className="fill-room narrow text-note">
      {AGENTS.map((a, i) => (
        <div key={a.name} className={`flex flex-1 flex-col ${i ? "mt-5" : ""}`}>
          <div className="flex justify-between gap-3 leading-tight">
            <p className="flex items-center gap-x-2.5">
              <span className="text-section font-semibold leading-none text-out">{a.near}%</span>
              <span>
                <span className="block font-semibold">{a.name}</span>
                <span className="text-mute">within 5 units of zero</span>
              </span>
            </p>
            <p className="flex items-center gap-x-2.5">
              <span className="text-section font-semibold leading-none">{a.at(step)}</span>
              <span className="w-16 text-mute">
                units at step {commas(step)}
              </span>
            </p>
          </div>
          <Strip of={a} className="mt-2.5 min-h-[7.5rem] flex-1">
            <span className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink outline outline-1 outline-paper" style={{ left: `${(step / STEPS) * 100}%` }} aria-hidden="true" />
          </Strip>
        </div>
      ))}
      <div className="mt-3">
        <Slide label="Step of the run" text={commas(step)} min={0} max={STEPS} value={step} onChange={setStep} />
      </div>
      <p className="mt-1 text-mute">
        Units held at each step: bought above the line of zero, sold below it. Green is within 5 units of it, <By day="black" night="white" /> is further.
      </p>
    </div>
  )
}
