import data from "@/data/figures/zones.json"
import { base } from "@/lib/site"

const [x0, y0, x1, y1] = data.box
// top left corner of each label, in percent of the map
const label: Record<string, [number, number]> = {
  NORD: [61, 6],
  CNOR: [64, 33],
  CSUD: [74.5, 40.5],
  SUD: [90, 50],
  CALA: [91, 74],
  SICI: [78, 91],
  SARD: [13, 80.5],
}

const removed = (rmae: number) => `${Math.round((1 - rmae) * 100)}%`

/**
 * The seven bidding zones, each one its own gauge: the green part of its area is the share of the
 * weekly naive's error that the model removes, predicting the next hour.
 */
export function Zones() {
  return (
    <div className="relative max-w-[36rem] pr-[8%]">
      <div className="relative">
        <img
          src={`${base}/figures/zones.svg`}
          width={Math.round(x1 - x0)}
          height={Math.round(y1 - y0)}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
          alt={`Map of Italy in seven power bidding zones. Error removed, compared with the price of a week before: ${data.zones
            .map((z) => `${z.name} ${removed(z.rmae)}`)
            .join(", ")}.`}
        />
        <ul role="list" className="narrow text-data leading-[1.2] sm:text-note sm:leading-[1.2]" aria-hidden="true">
          {data.zones.map((z) => (
            <li key={z.id} className="absolute whitespace-nowrap" style={{ left: `${label[z.id][0]}%`, top: `${label[z.id][1]}%` }}>
              {z.name}
              <span className="block font-semibold text-out">{removed(z.rmae)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
