"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"

// 115.2 metres of ground: three cells of the plain classifier, or twelve of the teacher
const SCENE = 115.2
const COARSE = 38.4
const FINE = 9.6
const HEAP = 7.5
// where the heap lies in the scene, in metres: any place would do
const AT = { x: 58.6, y: 49.05 }

/** share of the objects found, in percent: the table of the write-up, at 120 cm */
const MODELS = {
  plain: { cell: COARSE, found: 28, text: "The classifier alone, on an image of 120 cm per pixel." },
  added: { cell: FINE, found: 66, text: "The same image of 120 cm, after training next to the teacher." },
  teacher: { cell: FINE, found: 82, text: "The teacher sees the place at 30 cm, and is used in training only." },
}
type Model = keyof typeof MODELS

const under = (v: number, cell: number) => Math.floor(v / cell) * cell

/** The square a model can point at, on the ground and to scale, and the percent of the objects it finds, one to a square, filled from the bottom as on the home page. */
export function Heap() {
  const [at, setAt] = useState<Model>("added")
  const { cell, found, text } = MODELS[at]
  const lines: number[] = []
  for (let v = cell; v < SCENE - 1; v += cell) lines.push(v)
  return (
    <div>
      <div className="narrow grid grid-cols-2 gap-4 lg:max-w-[calc((var(--room)-12rem)*2+2.5rem)] lg:gap-10">
        <div>
          <Head n={`${cell} m`} text="the square it points at" />
          <svg viewBox={`0 0 ${SCENE} ${SCENE}`} className="mt-3 block h-auto w-full" role="img" aria-label={`Ground 115 metres wide, cut in squares of ${cell} metres. A heap of 7.5 metres lies in the one the model points at.`}>
            <rect width={SCENE} height={SCENE} className="fill-field" />
            <rect x={under(AT.x, COARSE)} y={under(AT.y, COARSE)} width={COARSE} height={COARSE} className={cell === COARSE ? "fill-ink" : "fill-line"} />
            {cell === FINE && <rect x={under(AT.x, FINE)} y={under(AT.y, FINE)} width={FINE} height={FINE} className="fill-ink" />}
            <path d={lines.map((v) => `M${v} 0V${SCENE}M0 ${v}H${SCENE}`).join("")} className="stroke-paper" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <rect x={AT.x} y={AT.y} width={HEAP} height={HEAP} className="fill-out" />
          </svg>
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
      <p className="narrow mt-3 text-note" aria-live="polite">
        {text}
      </p>
      <p className="narrow mt-1 text-note text-mute">On the ground, 115 metres wide, green is a typical heap of waste, 7.5 metres. At the right, green is what the added layer finds more.</p>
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
