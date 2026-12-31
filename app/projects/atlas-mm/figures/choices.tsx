"use client"

import { useState } from "react"
import { Key, Slide } from "@/components/figures/controls"
import data from "@/data/figures/market.json"

const N = data.want.length
const SIDE = 0.86
const GAP = (1 - SIDE) / 2
const [BUY, SELL, BOTH] = [1, 2, 3]
const WANTS = ["no order", "only to buy", "only to sell", "to buy and to sell"]
const lots = (n: number, most = N) => `${n}${n === most ? " or more" : ""} ${n === 1 ? "lot" : "lots"}`

/** one path for the squares of a kind, from `top` down for `tall`. The longer the queue to buy, the higher the row */
const squares = (kind: number, top = 0, tall = SIDE) =>
  data.want.flatMap((row, buy) => row.map((want, sell) => (want === kind ? `M${sell + GAP} ${+(N - 1 - buy + GAP + top).toFixed(2)}h${SIDE}v${tall}h-${SIDE}z` : ""))).join("")

// where it wants both, the upper half is to buy
const BUYS = squares(BUY) + squares(BOTH, 0, SIDE / 2)
const SELLS = squares(SELL) + squares(BOTH, SIDE / 2, SIDE / 2)

/**
 * What the best policy wants when it holds nothing and has no orders, a square for each pair of queues: results/best.npz of atlas-mm,
 * read by scripts/figures/market.py.
 */
export function Choices({ at }: { at?: { buy: number; sell: number } }) {
  return (
    <div className={`narrow text-data ${at ? "" : "max-w-[17rem]"}`}>
      <div className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-1.5">
        <span className="flex flex-col justify-between py-[1.5%] text-right text-mute" aria-hidden="true">
          <span>{N}</span>
          <span>1</span>
        </span>
        <svg
          viewBox={`0 0 ${N} ${N}`}
          className="block w-full bg-field"
          role="img"
          aria-label={`A grid of ${N} by ${N} squares, one for each pair of queues. The best policy wants only to buy when the queue of buyers is long and the queue of sellers is shorter, only to sell in the opposite case, and nothing when both are very short or very long.`}
        >
          <path d={BUYS} className="fill-ink" />
          <path d={SELLS} className="fill-out" />
          {/* a ring that is seen on every ground */}
          {at &&
            ["stroke-paper [stroke-width:7]", "stroke-ink [stroke-width:2.5]"].map((ring) => (
              <rect key={ring} x={at.sell - 1} y={N - at.buy} width={1} height={1} fill="none" className={ring} vectorEffect="non-scaling-stroke" />
            ))}
        </svg>
        <span />
        <span className="mt-1 flex justify-between px-[1.5%] text-mute" aria-hidden="true">
          <span>1</span>
          <span>{N}</span>
        </span>
      </div>
      <Key className="mt-2" items={[["bg-ink", "Buys"], ["bg-out", "Sells"], ["bg-field", "No order"]]} />
      {!at && <p className="mt-1 text-mute">Orders waiting to buy (upwards) and to sell (across), in lots.</p>}
    </div>
  )
}

/** The same grid, with the two queues to move. */
export function Queues() {
  const [buy, setBuy] = useState(12)
  const [sell, setSell] = useState(4)
  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,calc(var(--room)-5rem))_minmax(14rem,1fr)] xl:items-center xl:gap-x-8">
      <div className="max-w-[max(18rem,calc(var(--room,100svh-10rem)-5rem))]">
        <Choices at={{ buy, sell }} />
      </div>
      <div className="narrow mt-4 text-note xl:mt-0">
        <p className="min-h-[2.9em]" aria-live="polite" aria-atomic="true">
          With {lots(buy)} waiting to buy and {lots(sell)} to sell, the best policy wants <span className="font-semibold">{WANTS[data.want[buy - 1][sell - 1]]}</span>.
        </p>
        <div className="mt-3">
          <Slide label="Waiting to buy, upwards" text={lots(buy)} min={1} max={N} value={buy} onChange={setBuy} />
          <Slide label="Waiting to sell, across" text={lots(sell)} min={1} max={N} value={sell} onChange={setSell} />
        </div>
        <p className="mt-2 text-mute">Each square is one pair of queues at the best prices, for a market maker that holds nothing. A lot is 50,000 coins.</p>
      </div>
    </div>
  )
}
