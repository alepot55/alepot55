import data from "@/data/figures/market.json"
import { commas } from "@/lib/site"

const W = 1000
const H = 400
const TOP = 5000
const LOW = -55000
const y = (v: number) => ((TOP - v) / (TOP - LOW)) * H
const curve = (v: number[]) => [0, ...v].map((p, i) => `${i ? "L" : "M"}${((i / v.length) * W).toFixed(1)} ${y(p).toFixed(1)}`).join("")
const signed = (v: number) => `${v < 0 ? "-" : "+"}${commas(Math.abs(Math.round(v)))}`

const RUNS = [
  { name: "Measured every day", end: data.daily.at(-1)!, line: "stroke-out", tone: "text-out" },
  { name: "Measured once", end: data.fixed.at(-1)!, line: "stroke-ink", tone: "" },
]

/** The profit of the best policy added up over 60 recorded days: results/daily-october.json and daily-november.json of atlas-mm. */
export function Days() {
  return (
    <div className="narrow text-note">
      <p className="mb-2">Profit added up, in ticks</p>
      <div className="grid grid-cols-[1fr_auto]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="wipe block h-[clamp(15rem,42cqw,24rem)] w-full"
          role="img"
          aria-label={`Profit of the best policy from 2 October to 30 November 2023. Measured once, it ends at ${signed(RUNS[1].end)} ticks. Measured again every day, it ends at ${signed(RUNS[0].end)}.`}
        >
          <path d={`M0 ${y(0)}H${W}`} className="stroke-line" vectorEffect="non-scaling-stroke" />
          <path d={curve(data.fixed)} fill="none" className={RUNS[1].line} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <path d={curve(data.daily)} fill="none" className={RUNS[0].line} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative w-[8.25rem]" aria-hidden="true">
          {RUNS.map((r) => (
            <span key={r.name} className={`absolute left-2 -translate-y-1/2 whitespace-nowrap leading-tight ${r.tone}`} style={{ top: `${(y(r.end) / H) * 100}%` }}>
              {r.name}
              <b className="block font-semibold">{signed(r.end)}</b>
            </span>
          ))}
        </div>
      </div>
      <p className="mr-[8.25rem] mt-1.5 flex justify-between text-mute">
        <span>2 October 2023</span>
        <span>30 November</span>
      </p>
    </div>
  )
}
