"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"
import { COARSE, FINE, Ground } from "./grids"
import { FOUND } from "./numbers"

/** on images of 120 cm */
const MODELS = {
  plain: { cell: COARSE, found: FOUND.coarse.before, text: "The classifier alone, on an image of 120 cm per pixel." },
  added: { cell: FINE, found: FOUND.coarse.after, text: "The same image of 120 cm, after training next to the teacher." },
  teacher: { cell: FINE, found: FOUND.teacher, text: "The teacher sees the place at 30 cm, and is used in training only." },
}
type Model = keyof typeof MODELS

/** The square a model can point at, on the ground and to scale, and the percent of the objects it finds, one to a square, filled from the bottom as on the home page. */
export function Heap() {
  const [at, setAt] = useState<Model>("added")
  const { cell, found, text } = MODELS[at]
  return (
    <div>
      <div className="narrow grid grid-cols-2 gap-4 lg:max-w-[calc((var(--room)-12rem)*2+2.5rem)] lg:gap-10">
        <div>
          <Head n={`${cell} m`} text="the square it points at" />
          <div className="mt-3" role="img" aria-label={`Ground 115 metres wide, cut in squares of ${cell} metres. A heap of 7.5 metres lies in the one the model points at.`}>
            <Ground cell={cell} />
          </div>
        </div>
        <div>
          <Head n={`${found}%`} text="of the objects found" />
          <div className="mt-3 grid aspect-square grid-cols-10 gap-[2px] lg:gap-[3px]" aria-hidden="true">
            {Array.from({ length: 100 }, (_, i) => (
              <span key={i} style={{ gridRow: 10 - Math.floor(i / 10) }} className={i >= found ? "bg-field" : at === "added" && i >= MODELS.plain.found ? "bg-out" : "bg-ink"} />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Choice
          label="Which model"
          value={at}
          onChange={setAt}
          options={[
            ["plain", "Plain classifier"],
            ["added", "With the added layer"],
            ["teacher", "The teacher"],
          ]}
        />
      </div>
      <p className="narrow mt-3 text-note max-[399px]:min-h-[2.9em]" aria-live="polite" aria-atomic="true">
        {text}
      </p>
      <p className="narrow mt-1 min-h-[4.35em] text-note text-mute sm:min-h-[2.9em]">
        On 115 metres of ground, green is a typical heap of waste, 7.5 metres.
        {cell === FINE && " Grey is where the plain classifier points."}
        {at === "added" && " At the right, green is the gain."}
      </p>
    </div>
  )
}

function Head({ n, text }: { n: string; text: string }) {
  return (
    <p className="text-note leading-tight">
      <span className="mb-1 block text-work font-semibold leading-none lg:text-section">{n}</span>
      {text}
    </p>
  )
}
