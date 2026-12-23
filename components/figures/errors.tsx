import { By } from "@/components/figures/by"
import data from "@/data/figures/zones.json"

const zones = data.zones.map((z) => ({ name: z.name, model: z.mae, naive: z.mae / z.rmae })).sort((a, b) => b.naive - a.naive)
const WIDEST = zones[0].naive

/** The mean error one hour ahead, zone by zone: the price of a week before, and the model. */
export function Errors() {
  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-[6px]" aria-label="Mean absolute error in euros per megawatt hour">
        {zones.map((z) => (
          <li key={z.name} className="grid grid-cols-[6rem_1fr] items-center gap-3 sm:grid-cols-[8rem_1fr]">
            <span>{z.name}</span>
            <span className="flex items-center gap-2">
              <span className="grow-x flex h-8 text-paper" style={{ width: `calc((100% - 3rem) * ${z.naive / WIDEST})` }}>
                <span className="flex items-center overflow-hidden bg-ink pl-2" style={{ width: `${(z.model / z.naive) * 100}%` }}>
                  <span className="sr-only">model </span>
                  {z.model.toFixed(1)}
                </span>
                <span className="flex-1 bg-out" />
              </span>
              <span>
                <span className="sr-only">price of a week before </span>
                {z.naive.toFixed(1)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-mute">Average error one hour ahead, in euros per megawatt hour. The whole bar is the price of a week before, <By day="black" night="white" /> is the model, green the error it removes. I computed the error of the week before from the model&apos;s error and the ratio of the two.</p>
    </div>
  )
}
