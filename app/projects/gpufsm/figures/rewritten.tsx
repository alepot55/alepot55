"use client"

import { useState } from "react"
import { Bars } from "@/components/figures/bars"
import { Choice } from "@/components/figures/controls"
import data from "@/data/figures/lanes.json"

const WAYS = [
  ["paper", "As in the paper: one text for 128 threads"],
  ["1warp", "One text for 32 threads"],
  ["lanes", "One text for each thread"],
  ["lanes_retire", "The same, with the compiler pass"],
] as const
type Gpu = keyof typeof data.automata
const TOP = Math.max(...Object.values(data.automata).flatMap((way) => Object.values(way).flat()))

/** Time of the Triton automata relative to CUDA: docs/after-the-paper/ of abstraction-regret, 1 January 2027, read by scripts/figures/measured.py. */
export function Rewritten() {
  const [gpu, setGpu] = useState<Gpu>("l4")
  return (
    <div>
      <Choice
        label="GPU"
        value={gpu}
        onChange={setGpu}
        options={[
          ["l4", "NVIDIA L4"],
          ["a100", "A100"],
        ]}
      />
      <p className="narrow mb-4 mt-3 text-note text-mute">Time of Triton relative to CUDA</p>
      <Bars
        label="Time of Triton relative to CUDA"
        top={TOP}
        bars={WAYS.map(([way, name]) => {
          const [from, to] = data.automata[gpu][way]
          return { name, value: to, text: `${from === to ? to : `${from} to ${to}`}x`, tone: way === "lanes_retire" ? "bg-out" : undefined }
        })}
      >
        The same algorithm each time, on 2,048 texts, with automata of 32 and 64 states. A bar ends at the larger of the two.
      </Bars>
    </div>
  )
}
