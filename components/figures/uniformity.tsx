"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"

// 2 clusters of 2 workgroups of 2 subgroups of 8 threads. `rows` is how many rows see the same value.
const VALUES = {
  lane: { name: "Lane number", short: "Lane", rows: 0, scope: "none, it differs inside every subgroup", at: (_: number, col: number) => col },
  subgroup: { name: "Subgroup number", short: "Subgroup", rows: 1, scope: "the subgroup", at: (row: number) => row % 2 },
  block: { name: "Workgroup number", short: "Workgroup", rows: 2, scope: "the workgroup", at: (row: number) => row >> 1 },
  cluster: { name: "Cluster number", short: "Cluster", rows: 4, scope: "the cluster", at: (row: number) => row >> 2 },
  constant: { name: "A constant", short: "Constant", rows: 8, scope: "all threads", at: () => 7 },
}
type Name = keyof typeof VALUES

/** 64 threads and the value each one sees: the analysis finds the widest group that agrees. */
export function Uniformity() {
  const [name, setName] = useState<Name>("block")
  const { rows, scope, at } = VALUES[name]
  const size = rows || 1
  return (
    <div>
      <Choice label="The value" value={name} onChange={setName} options={(Object.keys(VALUES) as Name[]).map((k) => [k, VALUES[k].short] as const)} />
      <div className="narrow mt-5 max-w-[34rem] space-y-2 text-note" aria-hidden="true">
        {Array.from({ length: 8 / size }, (_, g) => (
          <div key={g} className={`space-y-2 transition-colors duration-200 ${rows ? "bg-out text-paper" : ""}`}>
            {Array.from({ length: size }, (_, r) => (
              <div key={r} className={`grid grid-cols-8 ${rows ? "" : "gap-2"}`}>
                {Array.from({ length: 8 }, (_, col) => (
                  <span key={col} className={`flex h-8 items-center justify-center ${rows ? "" : "bg-field"}`}>
                    {at(g * size + r, col)}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="narrow mt-4 text-note" aria-live="polite">
        {VALUES[name].name}, the widest group that sees one value: <span className="font-semibold">{scope}</span>.
      </p>
      <p className="narrow mt-1 text-note text-mute">64 threads, one number each. A row is a subgroup, two rows a workgroup, four a cluster.</p>
    </div>
  )
}
