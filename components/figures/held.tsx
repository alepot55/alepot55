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

/** the two bins of 5 units or fewer */
const NEAR = [10, 11]
const AGENTS = [
  { name: "The formula", share: share(run.as_), near: 86 },
  { name: "PPO, the trained agent", share: share(run.ppo), near: 39 },
]
const TALLEST = Math.max(...AGENTS.flatMap((a) => a.share))

/** How long each market maker holds how much. Green is close to nothing, which is what both of them want. */
export function Held() {
  return (
    <div className="narrow text-note">
      <div className="space-y-5">
        {AGENTS.map((a) => (
          <div key={a.name} role="img" aria-label={`${a.name} holds 5 units or fewer for ${a.near} percent of the run. ${BINS.map(([lo, hi], i) => (a.share[i] >= 1 ? `${lo} to ${hi} units ${Math.round(a.share[i])} percent` : "")).filter(Boolean).join(", ")}.`}>
            <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] items-end gap-[2px]" aria-hidden="true">
              {/* over the bars that are low, before the tall ones */}
              <p className="col-span-5 col-start-1 row-start-1 self-start leading-tight">
                <span className="block text-section font-semibold leading-none text-out">{a.near}%</span>
                <span className="mt-1.5 block font-semibold">{a.name}</span>
                <span className="text-mute">of the run with 5 units or fewer</span>
              </p>
              {a.share.map((s, i) => (
                <span key={i} className="row-start-1 flex h-36 flex-col justify-end sm:h-40 lg:h-[calc(var(--room,26rem)/2-4rem)]" style={{ gridColumnStart: i + 1 }}>
                  <span className={`grow-y ${NEAR.includes(i) ? "bg-out" : "bg-rest"}`} style={{ height: `${(s / TALLEST) * 100}%` }} />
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
      <p className="mt-1 text-mute">Units held, in steps of five. A bar is the share of the 5,000 steps spent there.</p>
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
        </svg>
        <div className="relative w-[8.75rem]" aria-hidden="true">
          {/* of this one there is the final value, and no line */}
          <span className="absolute -left-1 h-2 w-2 -translate-y-1/2 bg-ink" style={{ top: `${(y(-5.7) / H) * 100}%` }} />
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
