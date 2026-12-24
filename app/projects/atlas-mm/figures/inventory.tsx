import { Drawn } from "@/components/figures/by"

// the units at the top and at the bottom of the drawing: scripts/figures/still.py
const TOP = 12
const LOW = -54

const top = (v: number) => `${((TOP - v) / (TOP - LOW)) * 100}%`

/** What each market maker is holding at every step of the same 5,000-step market. Each name stands on its line. */
export function Inventory() {
  return (
    <div className="narrow text-note">
      <p className="mb-2">Units held, at each of 5,000 steps</p>
      <div className="relative pl-9">
        <Drawn
          name="inventory"
          className="h-[clamp(17rem,48cqw,27rem)] w-full"
          alt="Inventory over 5,000 steps on the same market. The Avellaneda-Stoikov agent falls to minus 41, comes back near zero and ends at minus 51. The PPO agent goes back and forth between 0 and 5 for most of the first 1,500 steps, then falls to minus 30 and stays there."
        />
        {[10, 0, -50].map((v) => (
          <span key={v} className="absolute left-0 w-7 -translate-y-1/2 text-right text-data text-mute" style={{ top: top(v) }} aria-hidden="true">
            {v}
          </span>
        ))}
        <div className="pointer-events-none absolute inset-y-0 left-9 right-0 leading-tight" aria-hidden="true">
          <span className="absolute left-0 -translate-y-full pb-1 text-mute" style={{ top: top(5) }}>
            PPO buys 5, sells 5
          </span>
          <span className="absolute left-[56%] -translate-y-full pb-1 font-semibold" style={{ top: top(4) }}>
            The formula, 370 trades
          </span>
          <span className="absolute left-[56%] pt-1.5 text-mute" style={{ top: top(-30) }}>
            PPO, 2,488 trades
          </span>
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-9 text-data text-mute" aria-hidden="true">
        <span>Step 0</span>
        <span>5,000</span>
      </div>
    </div>
  )
}
