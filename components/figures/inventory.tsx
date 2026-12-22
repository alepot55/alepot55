import run from "@/data/figures/atlas.json"

const W = 1000
const H = 420
const TOP = 12
const LOW = -54
const y = (v: number) => ((TOP - v) / (TOP - LOW)) * H

/** a step line through [step, inventory] changes */
function line(pairs: number[][]): string {
  let d = ""
  pairs.forEach(([step, v], i) => {
    const X = ((step / run.steps) * W).toFixed(1)
    d += i ? `H${X}V${y(v).toFixed(1)}` : `M${X} ${y(v).toFixed(1)}`
  })
  return `${d}H${W}`
}

/** What each market maker is holding at every step of the same 5,000-step market. */
export function Inventory() {
  return (
    <div>
      <div className="relative pl-9">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="block h-[17rem] w-full sm:h-[26rem]"
          role="img"
          aria-label="Inventory over 5,000 steps on the same market, seed 42. The Avellaneda-Stoikov agent stays near zero for most of the run and falls to minus 51 at the end. The PPO agent moves all the way to its limit and back many times."
        >
          <path d={`M0 ${y(0)}H${W}`} className="stroke-line" vectorEffect="non-scaling-stroke" />
          <path d={line(run.ppo)} fill="none" className="stroke-[#a3a3a3]" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={line(run.as_)} fill="none" className="stroke-out" strokeWidth="2.25" vectorEffect="non-scaling-stroke" />
        </svg>
        {[0, -50].map((v) => (
          <span key={v} className="narrow absolute left-0 w-7 text-right text-data text-mute" style={{ top: `${(y(v) / H) * 100}%`, transform: "translateY(-50%)" }} aria-hidden="true">
            {v}
          </span>
        ))}
      </div>
      <div className="narrow mt-2 flex justify-between pl-9 text-data text-mute" aria-hidden="true">
        <span>Step 0</span>
        <span>5,000</span>
      </div>
      <ul role="list" className="narrow mt-3 grid gap-x-8 gap-y-2 text-note sm:grid-cols-2">
        <li className="text-out">
          <span className="font-semibold">Avellaneda-Stoikov</span>, 284 fills, inventory spread 7.19
        </li>
        <li className="text-mute">
          <span className="font-semibold">PPO</span>, 1,424 fills, inventory spread 22.40
        </li>
      </ul>
    </div>
  )
}
