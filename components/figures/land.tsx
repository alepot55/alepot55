"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Choice } from "@/components/figures/controls"
import { FILE } from "@/components/figures/province"

/** the four shades, a quarter of the green cells each: from the least usable land to the most */
const SHADES = [
  ["fill-out-1", "bg-out-1"],
  ["fill-out-2", "bg-out-2"],
  ["fill-out", "bg-out"],
  ["fill-out-4", "bg-out-4"],
]
// counted in data/figures/viterbo.json: 9,938 cells with a parcel in them, 1,000 with land that comes through
const CUTS = {
  all: { from: 0, n: "1,000", text: "of 9,938 cells have land where a plant may go." },
  half: { from: 2, n: "500", text: "cells, the half of the green with more usable land." },
  quarter: { from: 3, n: "250", text: "cells, the quarter of the green with the most usable land." },
}
type Cut = keyof typeof CUTS

/** The province of Viterbo on a 600 metre grid, large, and the land that comes through: all of it, or where there is more of it. */
export function Land() {
  const [cut, setCut] = useState<Cut>("all")
  const { from, n, text } = CUTS[cut]
  return (
    <div className="land">
      <div className="land-map relative">
        <svg
          viewBox="0 0 147 129"
          className="block h-auto w-full"
          shapeRendering="crispEdges"
          role="img"
          aria-label="Map of the province of Viterbo. Grey is the whole land registry, 677,534 parcels. Green, scattered in thin clusters, is the land of the 45,728 parcels ranked as admissible, in a stronger shade where a cell holds more of it."
        >
          <use href={`${FILE}#base`} className="fill-field" />
          {SHADES.map(([fill], i) => (
            <use key={fill} href={`${FILE}#kept${i + 1}`} className={`${fill} transition-opacity duration-300`} style={{ opacity: i < from ? 0 : 1 }} />
          ))}
        </svg>
        <span className="narrow absolute left-[44.9%] top-[33.6%] hidden -translate-x-1/2 -translate-y-1/2 text-data text-mute lg:block">Lake Bolsena</span>
        {/* 10 km are 16.67 cells of 147 */}
        <span className="narrow absolute bottom-0 right-[1%] w-[11.34%] border-b border-ink pb-0.5 text-right text-data">
          <span className="whitespace-nowrap">10 km</span>
        </span>
      </div>
      <div className="land-words narrow">
        <p className="text-note" aria-live="polite">
          <span className="block text-section font-semibold leading-none">{n}</span>
          <span className="mt-2 block xl:min-h-[2.9em]">{text}</span>
        </p>
        <div className="control mt-3">
          <Choice
            label="How much usable land a cell has"
            value={cut}
            onChange={setCut}
            options={[
              ["all", "All"],
              ["half", "Top half"],
              ["quarter", "Top quarter"],
            ]}
          />
        </div>
      </div>
      <p className="land-key narrow text-data text-mute">
        <span className="mr-2 inline-flex gap-[2px]" aria-hidden="true">
          {SHADES.map(([, bg]) => (
            <span key={bg} className={`h-3 w-3 ${bg}`} />
          ))}
        </span>
        <By day="Darker" night="Lighter" /> green, more usable land. One cell is 600 metres wide, and grey is the rest of the province.
      </p>
    </div>
  )
}
