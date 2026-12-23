"use client"

import { useState, type MouseEvent } from "react"
import { Key, Press, Slide } from "@/components/figures/controls"
import data from "@/data/figures/passes.json"

const LAST = data.passes.length - 1
// the last stage that is still right is the input of the pass that changed the meaning
const TURN = data.passes.map(([, v]) => v).lastIndexOf("mismatch")
// the GPU ran the miscompiled kernel, so a stage that disagrees with it is a correct one
const STATE: Record<string, { text: string; key: string; className: string }> = {
  mismatch: { text: "still correct", key: "correct", className: "bg-out" },
  match: { text: "wrong, as on the GPU", key: "wrong", className: "bg-ink" },
  unsupported: { text: "not covered by ttsem", key: "not covered by ttsem", className: "bg-line" },
}
const COUNT = Object.keys(STATE).map((k) => data.passes.filter(([, v]) => v === k).length)

/**
 * 88 stages of one compilation. ttsem runs the module every pass receives and compares it with
 * what the GPU returned. Where the two start to agree is where the meaning changed.
 */
export function Passes() {
  const [at, setAt] = useState(TURN)
  const [name, verdict] = data.passes[at]

  const pick = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setAt(Math.min(LAST, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * data.passes.length))))
  }

  return (
    <div>
      <Key items={Object.values(STATE).map((v, i) => [v.className, `${COUNT[i]} ${v.key}`])} />
      <p className="narrow mt-4 min-h-[3.2em] text-body leading-[1.6] sm:min-h-0" aria-live="polite">
        <span className="font-semibold">Stage {at + 1}</span>, the input of <span className="font-mono text-[0.8125rem]">{name}</span>: {STATE[verdict].text}
      </p>
      {/* a mouse reads by pointing. A finger has the slider, or a tap */}
      <div
        className="mt-3 flex h-24 cursor-crosshair select-none items-stretch gap-[2px] sm:h-32"
        role="img"
        aria-label="88 compiler stages in order. The first 23 are correct. Of the 65 after them 62 are wrong and 3 are not covered by ttsem. The pass between them, tritongpu-fuse-nested-loops, changed the meaning of the kernel."
        onClick={pick}
        onPointerMove={(e) => e.pointerType === "mouse" && pick(e)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setAt(TURN)}
      >
        {data.passes.map(([, v], i) => (
          <span key={i} className={`flex-1 ${STATE[v].className} ${i === at ? "-my-2" : ""}`} />
        ))}
      </div>
      <div className="mt-4">
        <Slide label="Stage" text={`${at + 1} of ${LAST + 1}`} min={0} max={LAST} value={at} onChange={setAt} />
        <div className="mt-1 flex gap-2">
          <Press disabled={at === 0} onClick={() => setAt(at - 1)}>
            Stage before
          </Press>
          <Press disabled={at === LAST} onClick={() => setAt(at + 1)}>
            Stage after
          </Press>
        </div>
      </div>
    </div>
  )
}
