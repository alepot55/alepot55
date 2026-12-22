"use client"

import { useState, type PointerEvent } from "react"
import data from "@/data/figures/passes.json"

const LAST = data.passes.length - 1
// the last stage that is still right is the input of the pass that changed the meaning
const TURN = data.passes.map(([, v]) => v).lastIndexOf("mismatch")
// the GPU ran the miscompiled kernel, so a stage that disagrees with it is a correct one
const STATE: Record<string, { text: string; className: string }> = {
  mismatch: { text: "still correct", className: "bg-out" },
  match: { text: "wrong, like the kernel the GPU ran", className: "bg-ink" },
  unsupported: { text: "not modelled", className: "bg-line" },
}

/**
 * 88 stages of one compilation. ttsem runs the module every pass receives and compares it with
 * what the GPU returned. Where the two start to agree is where the meaning changed.
 */
export function Passes() {
  const [at, setAt] = useState(TURN)
  const [name, verdict] = data.passes[at]

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setAt(Math.min(LAST, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * data.passes.length))))
  }

  return (
    <div>
      <div
        className="flex h-24 touch-pan-y items-stretch gap-[2px] sm:h-32"
        role="img"
        aria-label="88 compiler stages in order. The first 23 are correct, the rest are wrong: the pass between them, tritongpu-fuse-nested-loops, changed the meaning of the kernel."
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={(e) => e.pointerType === "mouse" && setAt(TURN)}
      >
        {data.passes.map(([, v], i) => (
          <span key={i} className={`flex-1 ${STATE[v].className} ${i === at ? "-my-2" : ""}`} />
        ))}
      </div>
      <div className="mt-4 justify-between gap-6 text-note sm:flex">
        <p className="narrow min-h-[2.9em]" aria-live="polite">
          Stage {at + 1}, into <span className="font-mono text-[0.8125rem]">{name}</span>: {STATE[verdict].text}
        </p>
        <div className="flex shrink-0 gap-5 sm:-mt-2.5">
          <button type="button" className="link h-11 disabled:text-mute" disabled={at === 0} onClick={() => setAt(at - 1)}>
            Back
          </button>
          <button type="button" className="link h-11 disabled:text-mute" disabled={at === LAST} onClick={() => setAt(at + 1)}>
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
