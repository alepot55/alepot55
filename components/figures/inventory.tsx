import { Drawn } from "@/components/figures/by"

// the units at the top and at the bottom of the drawing: scripts/figures/still.py
const TOP = 12
const LOW = -54

/** What each market maker is holding at every step of the same 5,000-step market. */
export function Inventory() {
  return (
    <div>
      <p className="narrow mb-2 text-note">Units held, at each of 5,000 steps</p>
      <div className="relative pl-9">
        <Drawn
          name="inventory"
          className="h-[clamp(17rem,48cqw,27rem)] w-full lg:h-[calc(var(--room,34rem)-7.5rem)] lg:[.peek_&]:h-[27rem] [.on-home_&]:h-[11rem] lg:[.on-home_&]:h-[12rem]"
          alt="Inventory over 5,000 steps on the same market, seed 42. The Avellaneda-Stoikov agent falls to minus 41, comes back near zero and ends at minus 51. The PPO agent goes back and forth between 0 and 5 for most of the first 1,500 steps, then falls to minus 30 and stays there."
        />
        {[10, 0, -50].map((v) => (
          <span key={v} className="narrow absolute left-0 w-7 text-right text-data text-mute" style={{ top: `${((TOP - v) / (TOP - LOW)) * 100}%`, transform: "translateY(-50%)" }} aria-hidden="true">
            {v}
          </span>
        ))}
      </div>
      <div className="narrow mt-2 flex justify-between pl-9 text-data text-mute" aria-hidden="true">
        <span>Step 0</span>
        <span>5,000</span>
      </div>
      <ul role="list" className="narrow mt-3 grid gap-x-10 gap-y-2 text-note">
        {[
          { name: "Avellaneda-Stoikov, the formula", fills: "370 trades", line: "border-t-2 border-ink" },
          { name: "PPO, the learned one", fills: "2,488 trades", line: "border-t border-rest" },
        ].map((a) => (
          <li key={a.name} className="flex items-center gap-3">
            <span className={`w-6 shrink-0 ${a.line}`} aria-hidden="true" />
            <span>
              {a.name}, {a.fills}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
