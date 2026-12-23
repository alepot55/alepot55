"use client"

import { useState } from "react"
import { Slide } from "@/components/figures/controls"

const X = [0, 1, 2, 3, 4, 5]
const RIGHT = [0, 0, 1, 2, 3, 4]

/** x[1:] = x[:-1].clone(), the program of PyTorch issue 197829, with the copy and without it. */
export function InPlace() {
  const [n, setN] = useState(3)
  const x = [...X]
  for (let i = 1; i <= n; i++) x[i] = x[i - 1]
  const lost = x.slice(1, n + 1).filter((v, i) => v !== RIGHT[i + 1]).length
  const cell = "flex aspect-square items-center justify-center text-lead transition-colors duration-200 sm:aspect-[4/3] sm:text-work"

  return (
    <div>
      <p className="font-mono text-data sm:text-note">x[1:] = x[:-1].clone()</p>
      {[
        { name: "With the copy", values: RIGHT, tone: () => "bg-out text-paper" },
        {
          name: "Without it, one value at a time",
          values: x,
          tone: (v: number, i: number) => (i > n ? "bg-field text-mute" : v === RIGHT[i] ? "bg-out text-paper" : "bg-ink text-paper"),
        },
      ].map((row) => (
        <div key={row.name} className="narrow mt-5">
          <p className="text-note">{row.name}</p>
          <div className="mt-2 grid grid-cols-6 gap-[3px]">
            {row.values.map((v, i) => (
              <span key={i} className={`${cell} ${row.tone(v, i)}`}>
                {v}
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="mt-6">
        <Slide label="Values written" text={`${n} of 5`} min={0} max={5} value={n} onChange={setN} />
      </div>
      <p className="narrow mt-1 min-h-[5.8em] sm:min-h-[2.9em] text-note text-mute" aria-live="polite">
        {lost === 0 ? "Green is right." : `${lost} of the ${n} values written are wrong, in black: each one read a value that was already overwritten.`} On a GPU a block of values
        moves at once, and they are lost where two blocks meet.
      </p>
    </div>
  )
}
