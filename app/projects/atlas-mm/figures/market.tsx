"use client"

import { useState } from "react"
import { Slide } from "@/components/figures/controls"

// the settings of scripts/run_simulation.py, and the median volatility of the replayed run
const GAMMA = 50
const KAPPA = 50
const SIGMA = 0.0126
const MID = 100
const HALF = 0.4
const at = (price: number) => ((price - MID + HALF) / (2 * HALF)) * 100

/** Where the formula quotes, for the units held and the time left, and in outline where it would with nothing held. */
export function Quotes() {
  const [held, setHeld] = useState(10)
  const [left, setLeft] = useState(100)
  const tau = left / 100
  const shift = held * GAMMA * SIGMA ** 2 * tau
  const spread = GAMMA * SIGMA ** 2 * tau + (2 / GAMMA) * Math.log(1 + GAMMA / KAPPA)
  const [bid, ask] = [MID - shift - spread / 2, MID - shift + spread / 2]
  const cents = Math.round(Math.abs(shift) * 100)
  const said = cents ? `${cents} ${cents === 1 ? "cent" : "cents"} ${held > 0 ? "lower" : "higher"} than with nothing held` : "as with nothing held"
  const box = { width: `${at(spread) - at(0)}%` }
  return (
    <div className="narrow text-note">
      <p className="text-center text-mute" aria-hidden="true">
        Market price {MID.toFixed(2)}
      </p>
      <div className="relative mt-1.5 h-16 bg-field sm:h-20" aria-hidden="true">
        <span className="absolute inset-y-0 left-1/2 w-px bg-ink" />
        {/* from where the two prices would be to where they are */}
        <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-out" style={{ left: `${at(MID - Math.max(shift, 0))}%`, width: `${at(Math.abs(shift)) - at(0)}%` }} />
        <span className="absolute inset-y-3 -translate-x-1/2 border-2 border-rest" style={{ left: "50%", ...box }} />
        <span className="absolute inset-y-3 -translate-x-1/2 bg-out" style={{ left: `${at(MID - shift)}%`, ...box }} />
      </div>
      <p className="mt-3 min-h-[2.9em] sm:min-h-0" aria-live="polite" aria-atomic="true">
        <span className="font-semibold">
          Buys at {bid.toFixed(2)}, sells at {ask.toFixed(2)}:
        </span>{" "}
        {said}.
      </p>
      <div className="mt-2">
        <Slide label="Units held" text={held} min={-45} max={45} value={held} onChange={setHeld} />
        <Slide label="Time left in the run" text={`${left} percent`} min={0} max={100} value={left} onChange={setLeft} />
      </div>
      <p className="mt-1 text-mute">
        Green goes from the price it buys at to the price it sells at, and the outline is the same with nothing held. The settings are those of the run, with its
        median volatility (how much the price moves), 0.0126. The shift shrinks as time runs out.
      </p>
    </div>
  )
}
