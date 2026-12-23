"use client"

import { useState } from "react"
import run from "@/data/figures/trials.json"

const Z = 1.959964

/** the Wilson 95 percent interval agentrial reports */
function wilson(k: number, n: number): [number, number] {
  const p = k / n
  const d = 1 + (Z * Z) / n
  const c = (p + (Z * Z) / (2 * n)) / d
  const h = (Z * Math.sqrt((p * (1 - p)) / n + (Z * Z) / (4 * n * n))) / d
  return [Math.max(0, c - h), Math.min(1, c + h)]
}

const NAMES: Record<string, string> = {
  "simple-math": "247 x 18",
  "capital-lookup": "Capital lookup",
  "multi-step-calculation": "Price with tax",
  "unit-conversion": "Unit conversion",
  "compound-reasoning": "Recipe for seven",
  "ambiguous-query": "Ambiguous query",
  "unnecessary-tool-call": "No tool needed",
}

/** A recorded run: what is known about each case after n trials, with the slider choosing n. */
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
              <span className="narrow text-data">{NAMES[c.name] ?? c.name}</span>
              <span className="relative block h-[clamp(1.5rem,5cqw,2.5rem)] bg-field" aria-hidden="true">
                <span className="absolute inset-y-0 bg-out" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
                <span className="absolute inset-y-0 w-[2px] -translate-x-full bg-ink" style={{ left: `${(k / n) * 100}%` }} />
              </span>
              <span className="narrow text-right text-data">
                {k}/{n}
              </span>
            </li>
          )
        })}
      </ul>
      <label className="mt-4 block text-note">
        <span className="narrow flex justify-between text-data text-mute">
          <span>After {n === 1 ? "1 trial" : `${n} trials`} of each case</span>
          <span>95 percent intervals</span>
        </span>
        <input
          type="range"
          min={1}
          max={20}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="mt-1 h-11 w-full cursor-pointer accent-[var(--ink)]"
          aria-label="Trials per case"
        />
      </label>
    </div>
  )
}
