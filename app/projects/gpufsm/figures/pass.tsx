"use client"

import { useState } from "react"
import { Choice, Key } from "@/components/figures/controls"
import data from "@/data/figures/lanes.json"

const NAMES: Record<string, string> = {
  sum: "Sum of the numbers up to one",
  gcd: "Greatest common divisor",
  collatz: "Collatz steps",
  mandelbrot: "Mandelbrot set",
  spmv: "Sparse matrix times vector",
  probe: "Search in a hash table",
  dfa: "Automaton in one state at a time",
  bits: "Two loops, one in the other",
}
type Gpu = keyof typeof data.kernels
const TOP = Math.max(...Object.values(data.kernels).flatMap((rows) => rows.map((r) => r.before)))

/** Time of 8 Triton kernels relative to CUDA, without and with the pass: bench/results/ of triton-perlane-retire, read by scripts/figures/measured.py. */
export function Pass() {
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
      <Key
        className="mt-4"
        items={[
          ["bg-ink", "Triton"],
          ["bg-out", "With the pass"],
        ]}
      />
      <ul role="list" className="narrow mt-4 space-y-3 text-note" aria-label="Time relative to CUDA, without and with the pass">
        {data.kernels[gpu].map((k) => (
          <li key={k.name}>
            <p>{NAMES[k.name]}</p>
            {(
              [
                [k.before, "bg-ink", "Triton"],
                [k.after, "bg-out", "With the pass"],
              ] as const
            ).map(([x, colour, name]) => (
              <span key={name} className="mt-[3px] flex items-center gap-2 leading-none">
                <span className={`grow-x h-4 ${colour}`} style={{ width: `calc((100% - 3.5rem) * ${x / TOP})` }} aria-hidden="true" />
                <span className="sr-only">{name}</span>
                {x.toFixed(2)}x
              </span>
            ))}
          </li>
        ))}
      </ul>
      <p className="narrow mt-4 text-note text-mute">Time relative to CUDA, for about a million elements. Each version has its best size of tile.</p>
    </div>
  )
}
