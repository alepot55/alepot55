import map from "@/data/figures/viterbo.json"

/** The province of Viterbo on a 600 metre grid: all of it, and the part that comes through. */
export function Viterbo() {
  return (
    <div className="relative max-w-[calc((100svh-5rem)*1.14)]">
      <svg
        viewBox={`-1 -1 ${map.w + 2} ${map.h + 2}`}
        className="block h-auto w-full"
        role="img"
        aria-label="Map of the province of Viterbo. Grey is the whole cadastre, 677,534 parcels. Green, scattered in thin clusters, is the 45,728 parcels ranked as admissible."
      >
        <path d={map.base} className="fill-field" />
        {map.kept.map((d, i) => (
          <path key={i} d={d} className="fill-out" />
        ))}
        <path d={`M${map.w - 17.7} ${map.h - 1}h16.67`} className="stroke-ink" strokeWidth="0.4" />
      </svg>
      <span className="narrow absolute left-[45.2%] top-[34%] hidden -translate-x-1/2 -translate-y-1/2 text-data text-mute lg:block">Lake Bolsena</span>
      <span className="narrow absolute bottom-[2.6%] right-[1%] text-data">10 km</span>
    </div>
  )
}

const STEPS = [
  { n: 677534, label: "parcels in the cadastre" },
  { n: 49366, label: "in a category the law opens to solar plants" },
  { n: 45728, label: "left after the excluding constraints, and ranked" },
]

/** the same three counts as areas, so the first cut looks as large as it is */
export function Funnel() {
  return (
    <ul role="list" className="space-y-4">
      {STEPS.map((s, i) => (
        <li key={s.n}>
          <p className="narrow text-note">
            <span className="font-semibold">{s.n.toLocaleString("en-US")}</span> {s.label}
          </p>
          <span
            className={`mt-1.5 block h-7 ${i === STEPS.length - 1 ? "bg-out" : i ? "bg-ink" : "bg-field"}`}
            style={{ width: `${(s.n / STEPS[0].n) * 100}%` }}
            aria-hidden="true"
          />
        </li>
      ))}
    </ul>
  )
}
