import { By } from "@/components/figures/by"
import data from "@/data/figures/zones.json"

const zones = data.zones.map((z) => ({ name: z.name, model: z.mae, naive: z.mae / z.rmae })).sort((a, b) => b.naive - a.naive)
const WIDEST = zones[0].naive

/** The error one hour ahead in each zone, to scale: the whole bar is the price of a week before, black is what the model leaves. */
export function Removed() {
  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-[3px]" aria-label="Mean absolute error one hour ahead, in euros per megawatt hour">
        {zones.map((z, i) => (
          <li key={z.name} className="grow-x flex h-[clamp(2.75rem,5.4cqw,4.5rem)] items-stretch" style={{ width: `${(z.naive / WIDEST) * 100}%` }}>
            <span className="flex items-center justify-between bg-wall pl-[var(--gutter)] pr-2.5 text-paper lg:pr-4" style={{ width: `${(z.model / z.naive) * 100}%` }}>
              <span className="sr-only">{z.name}, model </span>
              {/* the first bar says what the two numbers are */}
              <span aria-hidden="true">{i === 0 && "Model"}</span>
              <span className="lg:text-lead">{z.model.toFixed(1)}</span>
            </span>
            <span className="flex flex-1 items-center justify-between bg-out pl-2.5 text-paper pr-[var(--gutter)] lg:pl-4">
              <span className="font-semibold lg:text-lead" aria-hidden="true">{z.name}</span>
              <span className="flex items-baseline gap-2 lg:gap-3">
                <span className={i ? "sr-only" : "max-[351px]:sr-only"}>Price of a week before </span>
                {!i && <span className="hidden max-[351px]:inline" aria-hidden="true">Week before</span>}
                <span className="lg:text-lead">{z.naive.toFixed(1)}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mx-[var(--gutter)] mt-3 max-w-[46rem] text-mute">
        Error one hour ahead, in euro per megawatt hour, over 60 days held out from training. The whole bar is the price of a week before, <By day="black" night="grey" /> is the model.
      </p>
    </div>
  )
}
