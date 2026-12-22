"use client"

import { useState } from "react"
import data from "@/data/figures/passes.json"

// the last stage that still disagrees is the input of the pass that changed the meaning
const first = data.passes.map(([, v]) => v).lastIndexOf("mismatch")
const TEXT: Record<string, string> = {
  mismatch: "disagrees with the GPU",
  match: "agrees with the GPU",
  unsupported: "not modelled",
}

/**
 * 88 stages of one compilation. ttsem runs the module every pass receives; the GPU ran the
 * miscompiled end product. Where the two start to agree is where the meaning changed.
 */
export function Passes() {
  const [at, setAt] = useState(first)
  const [name, verdict] = data.passes[at]
  return (
    <div>
      <div
        className="flex h-24 items-stretch gap-[2px] sm:h-32"
        role="img"
        aria-label="88 compiler stages in order. The first 23 disagree with the GPU, the rest agree: the pass between them, tritongpu-fuse-nested-loops, changed the meaning of the kernel."
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const i = Math.floor(((e.clientX - r.left) / r.width) * data.passes.length)
          setAt(Math.min(data.passes.length - 1, Math.max(0, i)))
        }}
        onPointerLeave={() => setAt(first)}
      >
        {data.passes.map(([, v], i) => (
          <span
            key={i}
            className={`flex-1 ${v === "mismatch" ? "bg-ink" : v === "match" ? "bg-out" : "bg-line"} ${
              i === at ? "-my-2" : ""
            }`}
          />
        ))}
      </div>
      <p className="narrow mt-4 text-note">
        Stage {at + 1}, into <span className="font-mono text-[0.8125rem]">{name}</span>: {TEXT[verdict]}
      </p>
    </div>
  )
}
