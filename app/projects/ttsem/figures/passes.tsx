"use client"

import { useState, type MouseEvent } from "react"
import { Key, Press, Slide } from "@/components/figures/controls"
import data from "@/data/figures/passes.json"
import { part, within } from "@/lib/pointer"

const LAST = data.passes.length - 1
// the last stage that is still right is the input of the pass that changed the meaning
const TURN = data.passes.map(([, v]) => v).lastIndexOf("mismatch")
// the GPU ran the miscompiled kernel, so a stage that disagrees with it is a correct one
const STATE: Record<string, { text: string; className: string }> = {
  mismatch: { text: "correct", className: "bg-out" },
  match: { text: "wrong", className: "bg-ink" },
  unsupported: { text: "not covered by ttsem", className: "bg-line" },
}
const COUNT = Object.keys(STATE).map((k) => data.passes.filter(([, v]) => v === k).length)
const along = (stages: number) => `${(stages / data.passes.length) * 100}%`

/**
 * 88 stages of one compilation. ttsem runs the module every pass receives and compares it with
 * what the GPU returned. Where the two start to agree is where the meaning changed.
 */
export function Passes() {
  const [chosen, setChosen] = useState(TURN)
  // what a mouse points at, until it leaves
  const [over, setOver] = useState<number | null>(null)
  const at = over ?? chosen
  const [name, verdict] = data.passes[at]

  const under = (e: MouseEvent<HTMLDivElement>) => part(within(e).x, data.passes.length)

  return (
    <div>
      <Key items={Object.values(STATE).map((v, i) => [v.className, `${COUNT[i]} ${v.text}`])} />
      <div className="relative mt-5 pt-12">
        {/* the pass between the last stage that is right and the first that is not */}
        <div className="narrow absolute bottom-0 top-0 border-l border-ink pl-2 text-note leading-tight" style={{ left: along(TURN + 1) }} aria-hidden="true">
          This pass broke it
          <span className="mt-0.5 block whitespace-nowrap font-mono text-[0.75rem] [font-stretch:100%] sm:text-data">{data.passes[TURN][0]}</span>
        </div>
        {/* a mouse reads by pointing. A finger has the slider, or a tap */}
        <div
          className="relative flex h-24 cursor-crosshair select-none items-stretch sm:h-32"
          role="img"
          aria-label="88 compiler stages in order. The first 23 are correct. Of the 65 after them 62 are wrong and 3 are not covered by ttsem. The pass between them, tritongpu-fuse-nested-loops, changed the meaning of the kernel."
          onClick={(e) => setChosen(under(e))}
          onPointerMove={(e) => e.pointerType === "mouse" && setOver(under(e))}
          onPointerLeave={() => setOver(null)}
        >
          {data.passes.map(([, v], i) => (
            <span key={i} className={`mx-px flex-1 ${STATE[v].className}`} />
          ))}
        </div>
      </div>
      <div className="relative mt-1 h-2" aria-hidden="true">
        <span className="absolute h-full w-2 -translate-x-1/2 bg-ink" style={{ left: along(at + 0.5) }} />
      </div>
      <p className="narrow mt-2 min-h-[2.9em] text-note sm:min-h-0" aria-live="polite" aria-atomic="true">
        <span className="font-semibold">Stage {at + 1}</span>, before <span className="font-mono text-[0.75rem] [font-stretch:100%] sm:text-data">{name}</span>: {STATE[verdict].text}
      </p>
      <div className="mt-3">
        <Slide label="Stage" text={`${at + 1} of ${LAST + 1}`} min={0} max={LAST} value={at} onChange={setChosen} />
        <div className="mt-1 flex gap-2">
          <Press disabled={chosen === 0} onClick={() => setChosen(chosen - 1)}>
            Stage before
          </Press>
          <Press disabled={chosen === LAST} onClick={() => setChosen(chosen + 1)}>
            Stage after
          </Press>
        </div>
      </div>
    </div>
  )
}
