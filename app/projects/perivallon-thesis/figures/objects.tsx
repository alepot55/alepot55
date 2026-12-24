import { Key } from "@/components/figures/controls"
import { COARSE, FINE, Ground } from "./grids"

/** the side of the square a model can point at, on an image of 120 cm per pixel */
const CELLS = [
  { cell: COARSE, when: "before" },
  { cell: FINE, when: "after" },
]

/** Why it is hard, and what changed: the square a classifier points at, on the same ground, against a heap of waste. */
export function Objects() {
  return (
    <div className="narrow text-note">
      <div className="grid grid-cols-2 gap-x-4 sm:gap-x-10">
        {CELLS.map((c) => (
          <div key={c.when} role="img" aria-label={`115 metres of ground. The square the model points at ${c.when} is ${c.cell} metres wide, and a typical heap of waste is 7.5.`}>
            <p className="mb-3 leading-tight">
              <span className="block text-work font-semibold leading-none sm:text-section sm:leading-none">{c.cell} m</span>
              <span className="mt-1.5 block max-sm:max-w-[9.5rem]">where the classifier points, {c.when}</span>
            </p>
            <Ground cell={c.cell} />
          </div>
        ))}
      </div>
      <Key className="mt-3" items={[["bg-ink", "the square it points at, in 115 metres of ground"], ["bg-out", "a typical heap of waste, 7.5 m wide"]]} />
    </div>
  )
}
