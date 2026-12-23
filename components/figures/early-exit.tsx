"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"

// gigabits per second on an A100: table size in MB, CUDA, Warp, Triton.
// paper/data/cross_arch/dfa_latch_a100.csv in the artifact
const RUNS = {
  early: [
    [1, 91.53, 44.69, 25.09],
    [4, 80.31, 38.43, 24.24],
    [16, 71.55, 35.53, 22.72],
    [64, 44.28, 27.12, 21.73],
  ],
  same: [
    [1, 26.55, 20.43, 18.27],
    [4, 25.05, 17.16, 17.17],
    [16, 17.6, 12.26, 12.95],
    [64, 10.28, 8.72, 7.72],
  ],
}
const TOP = 4

/** The same measurement twice: as the paper has it, and with every kernel reading the same bytes. */
export function EarlyExit() {
  const [mode, setMode] = useState<keyof typeof RUNS>("same")
  return (
    <div>
      <Choice
        label="Which texts"
        value={mode}
        onChange={setMode}
        options={[
          ["early", "Texts that match early"],
          ["same", "Texts that never match"],
        ]}
      />
      <ul role="list" className="narrow mt-5 space-y-4 text-note" aria-label="Time relative to CUDA">
        {RUNS[mode].map(([mb, cuda, warp, triton]) => (
          <li key={mb} className="grid grid-cols-[3.5rem_1fr] gap-x-3">
            <span className="text-mute">{mb} MB</span>
            <span className="space-y-[3px]">
              {(
                [
                  ["Warp", cuda / warp, "bg-[#a3a3a3]"],
                  ["Triton", cuda / triton, "bg-ink"],
                ] as const
              ).map(([name, x, colour]) => (
                <span key={name} className="flex items-center gap-2">
                  <span className={`grow-x h-5 ${colour}`} style={{ width: `calc((100% - 6.5rem) * ${x / TOP})` }} aria-hidden="true" />
                  {name} {x.toFixed(2)}x
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="narrow mt-4 min-h-[5.8em] text-note min-[400px]:min-h-[4.35em] sm:min-h-[2.9em] text-mute" aria-live="polite">
        {mode === "early"
          ? "Every text matches after about 50 of its 1,024 bytes. CUDA and Warp stop there, Triton does not."
          : "No text matches, so all three read all 1,024 bytes."}{" "}
        Time relative to CUDA on an A100, by size of the automaton&apos;s table.
      </p>
    </div>
  )
}
