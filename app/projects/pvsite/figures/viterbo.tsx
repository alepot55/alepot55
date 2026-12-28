import { By, Drawn } from "@/components/figures/by"
import { commas } from "@/lib/site"
import { PARCELS } from "./numbers"
import { Lake, Shades } from "./province"

/** The province of Viterbo on a 600 metre grid: all of it, and the part that comes through. */
export function Viterbo() {
  return (
    <div className="max-w-[max(20rem,calc((var(--room,100svh-10rem)-3rem)*1.14))]">
      <div className="relative">
        <Drawn
          name="viterbo"
          width={149}
          height={131}
          className="h-auto w-full"
          alt={`Map of the province of Viterbo. The ground is the whole land registry, ${commas(PARCELS.all)} parcels. Green, scattered in thin clusters, is the land of the ${commas(PARCELS.left)} parcels ranked as admissible, in a stronger shade where a cell holds more of it.`}
        />
        {/* the file has a cell of paper around the map */}
        <Lake className="left-[44.1%] top-[34.8%]" />
        <span className="narrow absolute bottom-[2.6%] right-[1%] text-data">10 km</span>
      </div>
      <p className="narrow mt-3 text-data text-mute">
        <Shades className="mr-2" />
        <By day="Darker" night="Lighter" /> green, more usable land. One cell is 600 metres wide. Without green, the rest of the province.
      </p>
    </div>
  )
}

/** three steps, each drawn whole: `kept` goes on to the next bar, which opens it to the full width */
const STEPS = [
  { n: PARCELS.all, label: "parcels in the land registry", kept: PARCELS.open, went: "bg-line", stays: "bg-ink", gone: "in no category the law opens" },
  { n: PARCELS.open, label: "in a category the law opens to solar plants", kept: PARCELS.left, went: "bg-rest", stays: "bg-out", gone: "excluded by a constraint" },
  { n: PARCELS.left, label: "ranked", kept: PARCELS.left, went: "bg-out", stays: "bg-out", gone: "" },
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
              {!last && (
                <p className="flex gap-2">
                  <span className={`mt-[0.32rem] size-3 shrink-0 ${s.went}`} aria-hidden="true" />
                  {commas(s.n - s.kept)} {s.gone}
                </p>
              )}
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
