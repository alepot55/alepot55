"use client"

import { useState } from "react"
import { Bars } from "@/components/figures/bars"
import { Choice } from "@/components/figures/controls"
import data from "@/data/figures/training.json"
import { commas } from "@/lib/site"

const STEPS = data.steps
const MOST = STEPS.at(-1)!
const TOP = Math.max(...Object.values(MOST.ms))
const WHO = [
  ["flash-sae", "Flash-SAE"],
  ["sparsify", "sparsify"],
  ["dictionary_learning", "dictionary_learning"],
  ["SAELens", "SAELens"],
] as const

/** One training step at three sizes: benchmarks/results/step.jsonl of flash-sae, 1 January 2027, read by scripts/figures/measured.py. */
export function Step() {
  const [features, setFeatures] = useState(String(MOST.features))
  const step = STEPS.find((s) => String(s.features) === features)!
  return (
    <div>
      <Choice label="Features" value={features} onChange={setFeatures} options={STEPS.map((s) => [String(s.features), commas(s.features)] as const)} />
      <p className="narrow mb-4 mt-3 text-note text-mute">Time and memory of one step with {commas(step.features)} features</p>
      <Bars
        label="Time and memory of one training step"
        top={TOP}
        bars={WHO.map(([key, name]) => ({ name, value: step.ms[key], text: `${step.ms[key]} ms, ${step.gb[key].toFixed(1)} GB`, tone: key === "flash-sae" ? "bg-out" : undefined }))}
      >
        The bars are the time. A TopK autoencoder on 4,096 tokens, each {commas(step.width)} numbers wide, on an A100. Each library runs its own training code.
      </Bars>
    </div>
  )
}
