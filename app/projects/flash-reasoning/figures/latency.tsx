"use client"

import { useState } from "react"
import { Bars } from "@/components/figures/bars"
import { Choice } from "@/components/figures/controls"
import data from "@/data/figures/attention.json"

const STEPS = data.steps
const MOST = STEPS.at(-1)!
const TOP = Math.max(MOST.own, MOST.fasttree, MOST.cascade, MOST.alone)
const WHO = [
  ["own", "Flash-Reasoning"],
  ["fasttree", "FastTree, in Triton"],
  ["cascade", "FlashInfer, with the prompt shared"],
  ["alone", "FlashInfer, each branch alone"],
] as const

/** Microseconds for one attention step: benchmarks/results/h100.json of flash-reasoning, 1 January 2027, read by scripts/figures/measured.py. */
export function Latency() {
  const [branches, setBranches] = useState(String(MOST.branches))
  const step = STEPS.find((s) => String(s.branches) === branches)!
  return (
    <div>
      <Choice label="Branches" value={branches} onChange={setBranches} options={STEPS.map((s) => [String(s.branches), String(s.branches)] as const)} />
      <p className="narrow mb-4 mt-3 text-note text-mute">
        Microseconds for one step with {branches} {step.branches === 1 ? "branch" : "branches"}
      </p>
      <Bars label="Microseconds for one attention step" top={TOP} bars={WHO.map(([key, name]) => ({ name, value: step[key], text: String(step[key]), tone: key === "own" ? "bg-out" : undefined }))}>
        One new token for each branch, in one layer, on an H100. The prompt has 2,048 tokens and each branch 64 of its own. Alone, FlashInfer has two versions, and this is the faster.
      </Bars>
    </div>
  )
}
