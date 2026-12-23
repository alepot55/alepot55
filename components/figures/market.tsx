"use client"

import { useState } from "react"
import { Slide } from "@/components/figures/controls"

// the settings of scripts/run_simulation.py, and the volatility its comment gives
const GAMMA = 50
const KAPPA = 50
const SIGMA = 0.007
const MID = 100
const HALF = 0.16
const at = (price: number) => ((price - MID + HALF) / (2 * HALF)) * 100

/** Where the formula quotes, for the units held and the time left. */
export function Quotes() {
  const [held, setHeld] = useState(50)
  const [left, setLeft] = useState(100)
  const tau = left / 100
  const middle = MID - held * GAMMA * SIGMA ** 2 * tau
  const spread = GAMMA * SIGMA ** 2 * tau + (2 / GAMMA) * Math.log(1 + GAMMA / KAPPA)
  const bid = middle - spread / 2
  const ask = middle + spread / 2
  return (
    <div className="narrow text-note">
      <div className="relative h-36" role="img" aria-label={`Holding ${held} units, it buys at ${bid.toFixed(2)} and sells at ${ask.toFixed(2)}. The market price is ${MID.toFixed(2)}.`}>
        <div className="absolute inset-x-0 top-12 h-12 bg-field" />
        <div className="absolute top-12 h-12 bg-out" style={{ left: `${at(bid)}%`, width: `${at(ask) - at(bid)}%` }} />
        <div className="absolute bottom-4 left-1/2 top-8 w-px bg-ink" />
        <span className="absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap">Market price {MID.toFixed(2)}</span>
        <span className="absolute top-[6.4rem] -translate-x-full whitespace-nowrap pr-1 text-out" style={{ left: `${at(middle)}%` }}>
          buys at {bid.toFixed(2)}
        </span>
        <span className="absolute top-[6.4rem] whitespace-nowrap pl-1 text-out" style={{ left: `${at(middle)}%` }}>
          sells at {ask.toFixed(2)}
        </span>
      </div>
      <Slide label="Units held" text={held} min={-50} max={50} value={held} onChange={setHeld} />
      <Slide label="Time left in the run" text={`${left} percent`} min={0} max={100} value={left} onChange={setLeft} />
      <p className="mt-1 text-mute">The formula, with the settings of the run and a volatility of 0.007. Holding too much moves both prices down, and the shift shrinks as time runs out.</p>
    </div>
  )
}
