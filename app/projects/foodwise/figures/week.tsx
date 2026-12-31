import { Key } from "@/components/figures/controls"
import kitchen from "@/data/figures/kitchen.json"

/** [name, portions, the ones left when it expires], the first to expire on top */
const FOODS = kitchen.foods as [string, number, number][]
const ALL = FOODS.reduce((sum, [, had]) => sum + had, 0)
const LEFT = FOODS.reduce((sum, [, , left]) => sum + left, 0)
const WIDEST = Math.max(...FOODS.map(([, had]) => had))

/** What expires within the week in the example kitchen of the app, and what its plan does with it: scripts/figures/foodwise.mjs. */
export function Week() {
  return (
    <div className="narrow text-note">
      <Key items={[["bg-out", `${ALL - LEFT} portions eaten`], ["bg-ink", `${LEFT} expire`]]} />
      <ul role="list" className="mt-5 grid gap-x-10 gap-y-2 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-6">
        {FOODS.map(([name, had, left]) => (
          <li key={name} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
            <span>{name}</span>
            <span className="sr-only">
              {had - left} of {had} portions eaten
            </span>
            <span className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${WIDEST}, minmax(0, 1fr))` }} aria-hidden="true">
              {Array.from({ length: had }, (_, i) => (
                <span key={i} className={`h-8 ${i < had - left ? "bg-out" : "bg-ink"}`} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-mute">One block is one portion. The kitchen is the example of the app, with made-up foods and dates.</p>
    </div>
  )
}
