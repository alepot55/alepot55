import { Bars } from "@/components/figures/bars"
import data from "@/data/figures/market.json"

/** the rebate that the other figures and the text assume */
const ASSUMED = 0.3
const SHOWN = data.rebates.filter(([rebate]) => rebate >= 0.2)

/** What the best policy earns for each rebate: results/fees.json of atlas-mm. */
export function Rebates() {
  return (
    <>
      <p className="narrow mb-4 text-note text-mute">Ticks per hour of the best policy</p>
      <Bars
        label="Score of the best policy in ticks per hour, for each rebate"
        top={Math.max(...SHOWN.map(([, score]) => score))}
        bars={SHOWN.map(([rebate, score]) => ({
          name: `Rebate of ${rebate} ticks`,
          value: score,
          text: score.toFixed(1),
          tone: rebate === ASSUMED ? "bg-out" : undefined,
        }))}
      >
        Green is the rebate assumed on this page.
      </Bars>
    </>
  )
}
