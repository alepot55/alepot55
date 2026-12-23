import { By, Drawn } from "@/components/figures/by"
import { commas } from "@/lib/site"

/** a quarter of the green cells each, from the least usable land to the most: scripts/figures/still.py */
const SHADES = ["bg-out-1", "bg-out-2", "bg-out", "bg-out-4"]

/** The province of Viterbo on a 600 metre grid: all of it, and the part that comes through. */
export function Viterbo() {
  return (
    <div className="max-w-[max(20rem,calc((100svh-13rem)*1.14))]">
      <div className="relative">
        <Drawn
          name="viterbo"
          width={149}
          height={131}
          className="h-auto w-full"
          alt="Map of the province of Viterbo. Grey is the whole land registry, 677,534 parcels. Green, scattered in thin clusters, is the land of the 45,728 parcels ranked as admissible, in a stronger shade where a cell holds more of it."
        />
        <span className="narrow absolute left-[45.2%] top-[34%] hidden -translate-x-1/2 -translate-y-1/2 text-data text-mute lg:block">Lake Bolsena</span>
        <span className="narrow absolute bottom-[2.6%] right-[1%] text-data">10 km</span>
      </div>
      <p className="narrow mt-3 text-data text-mute">
        <span className="mr-2 inline-flex gap-[2px]" aria-hidden="true">
          {SHADES.map((s) => (
            <span key={s} className={`h-3 w-3 ${s}`} />
          ))}
        </span>
        <By day="Darker" night="Lighter" /> green, more usable land. One cell is 600 metres wide, and grey is the rest of the province.
      </p>
    </div>
  )
}

const STEPS = [
  { n: 677534, label: "parcels in the land registry" },
  { n: 49366, label: "in a category the law opens to solar plants" },
  { n: 45728, label: "left after the excluding constraints, and ranked" },
  { n: 611, label: "with room for the smallest plant, counted on an earlier run" },
]

/** what is left after each step, so the first cut looks as large as it is */
export function Funnel() {
  return (
    <ul role="list" className="space-y-4">
      {STEPS.map((s, i) => (
        <li key={s.n}>
          <p className="narrow text-note">
            <span className="font-semibold">{commas(s.n)}</span> {s.label}
          </p>
          <span
            className={`mt-1.5 block h-7 ${i > 1 ? "min-w-[3px] bg-out" : i ? "bg-ink" : "bg-line"}`}
            style={{ width: `${(s.n / STEPS[0].n) * 100}%` }}
            aria-hidden="true"
          />
        </li>
      ))}
    </ul>
  )
}
