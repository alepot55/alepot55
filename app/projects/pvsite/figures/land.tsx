"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Choice } from "@/components/figures/controls"
import { commas } from "@/lib/site"
import { PARCELS } from "./numbers"
import { FILE, Lake, STEPS, Shades } from "./province"

const SHOWN = {
  all: { n: commas(PARCELS.all), text: "parcels in the land registry." },
  left: { n: commas(PARCELS.left), text: "parcels where a plant may go." },
}
type Which = keyof typeof SHOWN

/** The province of Viterbo on a 600 metre grid, large: every parcel, or what the law and the constraints leave of them. */
export function Land() {
  const [which, setWhich] = useState<Which>("left")
  const { n, text } = SHOWN[which]
  const all = which === "all"
  return (
    <div className="land">
      <div className="land-map relative">
        <svg
          viewBox="0 0 147 129"
          className="block h-auto w-full"
          shapeRendering="crispEdges"
          data-part="picture"
          role="img"
          aria-label={`Map of the province of Viterbo. The whole province is the land registry, ${commas(PARCELS.all)} parcels. Green, scattered in thin clusters, is the land of the ${commas(PARCELS.left)} parcels ranked as admissible, in a stronger shade where a cell holds more of it.`}
        >
          <use href={`${FILE}#base`} className={all ? "fill-wall" : "fill-field"} />
          {!all && STEPS.map((tone, i) => <use key={tone} href={`${FILE}#kept${i + 1}`} className={tone} />)}
        </svg>
        {!all && <Lake />}
        {/* 10 km are 16.67 cells of 147 */}
        <span className="narrow absolute bottom-0 right-[1%] w-[11.34%] border-b border-ink pb-0.5 text-right text-data">
          <span className="whitespace-nowrap">10 km</span>
        </span>
      </div>
      <div className="land-words narrow">
        <p className="text-note" aria-live="polite" aria-atomic="true">
          <span className="block text-section font-semibold leading-none">{n}</span>
          <span className="mt-2 block xl:min-h-[2.9em]">{text}</span>
        </p>
        <div className="control mt-3">
          <Choice
            label="Which parcels the map shows"
            value={which}
            onChange={setWhich}
            options={[
              ["all", "Every parcel"],
              ["left", "What is left"],
            ]}
          />
        </div>
      </div>
      <p className="land-key narrow text-data text-mute">
        One cell is 600 metres wide.{" "}
        <span className={all ? "invisible" : ""}>
          <Shades className="ml-1 mr-1.5" />
          <By day="Darker" night="Lighter" /> green, more usable land. Grey is the rest of the province.
        </span>
      </p>
    </div>
  )
}
