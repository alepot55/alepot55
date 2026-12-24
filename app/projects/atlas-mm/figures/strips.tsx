import type { ReactNode } from "react"
import run from "@/data/figures/atlas.json"

export const STEPS = run.steps
/** the units at the top and at the bottom of a strip: neither of them ever holds more than 5 or less than -51 */
const [TOP, LOW] = [7, -60]
const near = (held: number) => Math.abs(held) <= 5

/** What one market maker holds, as [step, units] at each change. */
function agent(name: string, pairs: number[][]) {
  const until = (i: number) => pairs[i + 1]?.[0] ?? STEPS
  // from, to, units. Back to zero for three steps or less is under a pixel, and the block goes on: PPO does it 1,200 times
  const spans: [number, number, number][] = []
  pairs.forEach(([from, held], i) => {
    const last = spans.at(-1)
    if (last && (last[2] === held || (!held && until(i) - from <= 3 && pairs[i + 1]?.[1] === last[2]))) last[1] = until(i)
    else spans.push([from, until(i), held])
  })
  const steps = pairs.reduce((sum, [from, held], i) => sum + (near(held) ? until(i) - from : 0), 0)
  return {
    name,
    spans,
    /** percent of the run within 5 units of zero */
    near: Math.round((steps / STEPS) * 100),
    at: (step: number) => pairs.findLast(([from]) => from <= step)![1],
  }
}

export const AGENTS = [agent("The formula", run.as_), agent("PPO, trained", run.ppo)]
type Agent = (typeof AGENTS)[number]

/** The units held along the run, to scale: bought above the line of zero, sold below it. Green is within 5 units of it. */
export function Strip({ of: { name, spans, near: percent }, className, children }: { of: Agent; className: string; children?: ReactNode }) {
  const blocks = (close: boolean) => spans.map(([from, to, held]) => (held && near(held) === close ? `M${from} 0H${to}V${-held}H${from}z` : "")).join("")
  return (
    <div className={`relative bg-field ${className}`}>
      <svg
        viewBox={`0 ${-TOP} ${STEPS} ${TOP - LOW}`}
        preserveAspectRatio="none"
        className="wipe absolute inset-0 size-full"
        role="img"
        aria-label={`${name}: the units held over ${STEPS} steps. For ${percent} percent of them it is within 5 units of zero.`}
      >
        <path d={blocks(false)} className="fill-ink stroke-[var(--ink-area)]" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
        <path d={blocks(true)} className="fill-out" />
        <path d={`M0 0H${STEPS}`} className="stroke-rest" vectorEffect="non-scaling-stroke" />
        <path d={spans.map(([from, to, held]) => (near(held) ? `M${from} 0H${to}` : "")).join("")} className="stroke-[var(--out)]" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute left-2 -translate-y-1/2 text-data text-mute" style={{ top: `${((TOP + 50) / (TOP - LOW)) * 100}%` }} aria-hidden="true">
        -50 units
      </span>
      {children}
    </div>
  )
}

/** The two runs from further away. */
export function Holdings() {
  return (
    <div className="narrow">
      {AGENTS.map((a, i) => (
        <div key={a.name} className={i ? "mt-4" : ""}>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-work font-semibold text-out">{a.near}%</span>
            <span className="text-note">of the time near zero: {i ? "PPO, trained" : "the formula"}</span>
          </p>
          <Strip of={a} className="mt-1.5 h-[clamp(4.75rem,12cqw,8rem)]" />
        </div>
      ))}
      <p className="mt-2 text-data text-mute">Units held along the run: bought above the line of zero, sold below it. Green is within 5 units of it.</p>
    </div>
  )
}
