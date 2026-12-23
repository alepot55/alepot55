import data from "@/data/figures/zones.json"

const [x0, y0, x1, y1] = data.box
const W = x1 - x0
const H = y1 - y0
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
        <svg
          viewBox={`${x0} ${y0} ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Map of Italy in seven power bidding zones. Error removed, compared with the price of a week before: ${data.zones
            .map((z) => `${z.name} ${removed(z.rmae)}`)
            .join(", ")}.`}
        >
          {data.zones.map((z) => (
            <g key={z.id}>
              <clipPath id={`above-${z.id}`}>
                <rect x={z.box[0] - 2} y={z.level} width={z.box[2] - z.box[0] + 4} height={z.box[3] - z.level + 2} />
              </clipPath>
              <path d={z.d} className="fill-[#dcdcdc]" />
              <path d={z.d} className="fill-out" clipPath={`url(#above-${z.id})`} />
            </g>
          ))}
        </svg>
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
