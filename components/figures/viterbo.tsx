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

/** three steps, each drawn whole: `kept` goes on to the next bar, which opens it to the full width */
const STEPS = [
  { n: 677534, label: "parcels in the land registry", kept: 49366, went: "bg-line", stays: "bg-ink", gone: "in no category the law opens" },
  { n: 49366, label: "in a category the law opens to solar plants", kept: 45728, went: "bg-rest", stays: "bg-out", gone: "excluded by a constraint" },
  { n: 45728, label: "ranked", kept: 611, went: "bg-out", stays: "bg-out-4", gone: "" },
]

/** What is left after each step. The cut of the first is so large that every step gets the full width again, and the field between two bars says where it comes from. */
export function Funnel() {
  return (
    <ol role="list" className="narrow text-note">
      {STEPS.map((s, i) => {
        const before = STEPS[i - 1]
        const last = i === STEPS.length - 1
        return (
          <li key={s.n} className="relative">
            {before && (
              <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[calc(100%-3.5rem)] w-full" aria-hidden="true">
                <path d={`M0 0H${(100 * before.kept) / before.n}L100 10H0z`} className="fill-field" />
              </svg>
            )}
            <div className={`relative flex flex-wrap items-baseline justify-between gap-x-8 pb-2 ${before ? "pt-9 pl-3 lg:pt-12" : ""}`}>
              <p>
                <span className="mr-1.5 text-work font-semibold leading-none">{commas(s.n)}</span> {s.label}
              </p>
              <p className="flex gap-2">
                <span className={`mt-[0.32rem] size-3 shrink-0 ${last ? s.stays : s.went}`} aria-hidden="true" />
                {last ? "611 with room for the smallest plant, counted on an earlier run" : `${commas(s.n - s.kept)} ${s.gone}`}
              </p>
            </div>
            <span className="relative flex h-14" aria-hidden="true">
              <span className={s.stays} style={{ width: `${(100 * s.kept) / s.n}%` }} />
              <span className={`flex-1 ${s.went}`} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}
