import { Drawn } from "@/components/figures/by"
import { MAP, ZONES } from "./numbers"

const [x0, y0, x1, y1] = MAP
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

/**
 * The seven bidding zones, each one its own gauge: the green part of its area is the share of the
 * error of the day before's price that the model removes. It is `said` where nothing beside the map says so.
 */
export function Zones({ said }: { said?: boolean }) {
  return (
    <div className="relative max-w-[36rem] pr-[8%]">
      <div className="relative">
        <Drawn
          name="zones"
          width={Math.round(x1 - x0)}
          height={Math.round(y1 - y0)}
          className="h-auto w-full"
          alt={`Map of Italy in seven power bidding zones. Error removed, compared with the price of the day before: ${ZONES.map((z) => `${z.name} ${z.removed}%`).join(", ")}.`}
        />
        <ul role="list" className="narrow text-data leading-[1.2] sm:text-note sm:leading-[1.2]" aria-hidden="true">
          {ZONES.map((z) => (
            <li key={z.id} className="absolute whitespace-nowrap" style={{ left: `${label[z.id][0]}%`, top: `${label[z.id][1]}%` }}>
              {z.name}
              <span className="block font-semibold text-out">{z.removed}%</span>
            </li>
          ))}
        </ul>
      </div>
      {said && <p className="narrow mt-4 text-balance text-note text-mute">Green is the share of the error the model removes, compared with the price of the day before.</p>}
    </div>
  )
}
