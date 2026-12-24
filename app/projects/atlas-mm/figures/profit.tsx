import run from "@/data/figures/atlas.json"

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
