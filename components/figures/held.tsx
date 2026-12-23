import run from "@/data/figures/atlas.json"

const BINS: [number, number][] = [
  ...Array.from({ length: 10 }, (_, i): [number, number] => [-55 + i * 5, -51 + i * 5]),
  [-5, -1],
  [0, 5],
  [6, 10],
]

/** share of the run spent in each bin of inventory */
function share(pairs: number[][]): number[] {
  const steps = BINS.map(() => 0)
  pairs.forEach(([from, v], i) => {
    const to = pairs[i + 1]?.[0] ?? run.steps
    steps[BINS.findIndex(([lo, hi]) => v >= lo && v <= hi)] += to - from
  })
  return steps.map((n) => (n / run.steps) * 100)
}

const AGENTS = [
  { name: "The formula", share: share(run.as_), tone: "bg-ink", within: "86 percent of the run holding 5 units or fewer" },
  { name: "PPO", share: share(run.ppo), tone: "bg-rest", within: "39 percent" },
]
const TALLEST = Math.max(...AGENTS.flatMap((a) => a.share))

/** How long each market maker holds how much. */
export function Held() {
  return (
    <div className="narrow text-note">
      <div className="space-y-6">
        {AGENTS.map((a) => (
          <div key={a.name} role="img" aria-label={`${a.name}: ${BINS.map(([lo, hi], i) => (a.share[i] >= 1 ? `${lo} to ${hi} units ${Math.round(a.share[i])} percent` : "")).filter(Boolean).join(", ")}.`}>
            <p>
              <span className="font-semibold">{a.name}</span>, {a.within}
            </p>
            <div className="mt-2 grid h-36 grid-cols-[repeat(13,minmax(0,1fr))] items-end gap-[2px] sm:h-44" aria-hidden="true">
              {a.share.map((s, i) => (
                <span key={i} className={`flex h-full flex-col justify-end ${i === 10 || i === 11 ? "bg-field" : ""}`}>
                  <span className={`text-center text-data ${s >= 5 ? "" : "invisible"}`}>{Math.round(s)}%</span>
                  <span className={`grow-y ${a.tone}`} style={{ height: `${(s / TALLEST) * 82}%` }} />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-[repeat(13,minmax(0,1fr))] gap-[2px] border-t border-ink pt-1 text-center text-data text-mute" aria-hidden="true">
        {BINS.map(([lo], i) => (
          <span key={lo} className={i % 2 ? "max-sm:invisible" : ""}>
            {lo}
          </span>
        ))}
      </div>
      <p className="mt-1 text-mute">Units held, in steps of five, and the share of the 5,000 steps spent there. The grey band is 5 units or fewer.</p>
    </div>
  )
}

const W = 1000
const H = 400
const LOW = -40
const y = (v: number) => ((1 - v) / (1 - LOW)) * H
const curve = (v: number[]) => v.map((p, i) => `${i ? "L" : "M"}${((i / (v.length - 1)) * W).toFixed(1)} ${y(p).toFixed(1)}`).join("")

/** Profit along the run. The random agent is only its last value. */
export function Profit() {
  const ends = [
    { v: -1.51, text: "The formula, -1.51" },
    { v: -5.7, text: "Random quotes, -5.70" },
    { v: -37.67, text: "PPO, -37.67" },
  ]
  return (
    <div className="narrow text-note">
      <p className="mb-2">Profit over the 5,000 steps</p>
      <div className="grid grid-cols-[1fr_auto]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="wipe block h-[clamp(15rem,42cqw,24rem)] w-full"
          role="img"
          aria-label="Profit over the run. The formula ends at minus 1.51. PPO loses 37.27 in the first 1,500 steps and ends at minus 37.67. An agent that quotes at random ends at minus 5.70."
        >
          <path d={`M0 ${y(0)}H${W}`} className="stroke-line" vectorEffect="non-scaling-stroke" />
          <path d={curve(run.pnl.ppo)} fill="none" className="stroke-rest" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <path d={curve(run.pnl.as_)} fill="none" className="stroke-ink" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <path d={`M${W - 24} ${y(-5.7)}H${W}`} className="stroke-ink" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative w-[8.75rem]" aria-hidden="true">
          {ends.map((e) => (
            <span key={e.text} className="absolute left-2 -translate-y-1/2 whitespace-nowrap" style={{ top: `${(y(e.v) / H) * 100}%` }}>
              {e.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
