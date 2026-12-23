"use client"

import { useState } from "react"
import { Slide } from "@/components/figures/controls"

const OWN = ["Task", "Tools", "Checks"]
const SHARED = ["Tool surface", "Guardrails", "Evaluation harness", "Deployment path", "Observability"]
const MOST = 12

/** What has to be written as the agents grow: three parts each, over five that are there once. */
export function Fleet() {
  const [n, setN] = useState(6)
  const width = `${(n / MOST) * 100}%`
  return (
    <div className="narrow text-note">
      <div className="space-y-[3px]" aria-hidden="true">
        {OWN.map((name) => (
          <div key={name} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 sm:grid-cols-[10rem_1fr]">
            <span>{name}</span>
            <span className="grid h-9 grid-cols-[repeat(12,minmax(0,1fr))] gap-[3px]">
              {Array.from({ length: MOST }, (_, i) => (
                <span key={i} className={`transition-colors duration-200 ${i < n ? "bg-out" : "bg-field"}`} />
              ))}
            </span>
          </div>
        ))}
        {SHARED.map((name, i) => (
          <div key={name} className={`grid grid-cols-[7.5rem_1fr] items-center gap-3 sm:grid-cols-[10rem_1fr] ${i ? "" : "pt-3"}`}>
            <span>{name}</span>
            <span className="h-9 bg-field">
              <span className="block h-full bg-ink transition-[width] duration-200" style={{ width }} />
            </span>
          </div>
        ))}
      </div>
      <div className="mt-5">
        <Slide label="Agents" text={n} min={1} max={MOST} value={n} onChange={setN} />
      </div>
      <p className="mt-1" aria-live="polite">
        {n} {n === 1 ? "agent" : "agents"}: <span className="font-semibold text-out">{n * 3}</span> parts of their own, over the same <span className="font-semibold">5</span>. Built one by
        one they would need {n * 8}.
      </p>
      <p className="mt-1 text-mute">Each column is an agent. Green is written for it, black is in the platform once.</p>
    </div>
  )
}
