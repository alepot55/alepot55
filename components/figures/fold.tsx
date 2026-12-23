"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"

const FIELDS = [
  { name: "Instructions", cells: 224, kept: 72, before: "224", after: "72" },
  { name: "Shared memory", cells: 256, kept: 0, before: "16,384 bytes", after: "0 bytes" },
]

/** What one fold removes from one kernel. */
export function Fold() {
  const [mode, setMode] = useState<"before" | "after">("after")
  return (
    <div>
      <Choice
        label="The kernel"
        value={mode}
        onChange={setMode}
        options={[
          ["before", "Before the patch"],
          ["after", "After the patch"],
        ]}
      />
      <div className="mt-5 grid grid-cols-2 gap-x-4 sm:gap-x-8">
        {FIELDS.map((f) => (
          <div key={f.name} role="img" aria-label={`${f.name}: ${f.before} before the patch, ${f.after} after it.`}>
            <p className="narrow justify-between gap-4 text-note sm:flex">
              <span className="block">{f.name}</span>
              <span className="font-semibold">{f[mode]}</span>
            </p>
            <div className="mt-2 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[2px]">
              {Array.from({ length: f.cells }, (_, i) => (
                <span
                  key={i}
                  className={`aspect-square transition-colors duration-300 ${mode === "after" && i >= f.kept ? "bg-out" : "bg-ink"}`}
                  style={{ transitionDelay: `${Math.floor(i / 16) * 18}ms` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="narrow mt-3 text-note text-mute">One square is one machine instruction, or 64 bytes of memory. Green is what the patch removes.</p>
    </div>
  )
}
