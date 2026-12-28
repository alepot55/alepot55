"use client"

import { useState, type MouseEvent, type PointerEvent } from "react"
import { Key, change, follow } from "@/components/figures/controls"
import { MAP, ZONES } from "./numbers"
import { map } from "@/lib/maps"

const FILE = map("italy")
const [x0, y0, x1, y1] = MAP
const BOX = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`

const WIDEST = Math.max(...ZONES.map((z) => z.day))

// top left corner of each label, in percent of the map
const LABEL: Record<string, [number, number]> = {
  NORD: [66, 5],
  CNOR: [69.5, 26],
  CSUD: [81, 40.5],
  SUD: [98, 50],
  CALA: [99, 73.5],
  SICI: [84, 90.5],
  SARD: [14, 80.5],
}

/**
 * The seven zones of the market, large, each one its own gauge: the green part of its area is the share of the error of the
 * day before's price that the model removes. The zone the reader picks says its error in euros beside the map.
 */
export function Italy() {
  const [at, setAt] = useState("NORD")
  const zone = ZONES.find((z) => z.id === at)!
  /** a press picks a zone, and so does a mouse that goes over it */
  const pick = (id: string) => ({
    onClick: (e: MouseEvent) => id !== at && change(e, () => setAt(id)),
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && id !== at && follow(e.currentTarget, () => setAt(id)),
  })
  return (
    <div className="italy">
      <div className="italy-map relative">
        <svg viewBox={BOX} className="block h-auto w-full overflow-visible" role="img" aria-label={`Map of Italy in seven power bidding zones. Error removed, compared with the price of the day before: ${ZONES.map((z) => `${z.name} ${z.removed}%`).join(", ")}.`}>
          {ZONES.map((z) => (
            <g key={z.id} {...pick(z.id)} className="cursor-pointer">
              <clipPath id={`gauge-${z.id}`}>
                <rect x={x0} y={z.level} width={x1 - x0} height={y1 - z.level} />
              </clipPath>
              <use href={`${FILE}#${z.id}`} className={z.id === at ? "fill-rest" : "fill-line"} />
              <g clipPath={`url(#gauge-${z.id})`}>
                <use href={`${FILE}#${z.id}`} className="fill-out" />
              </g>
            </g>
          ))}
          {ZONES.map((z) => (
            <use key={z.id} href={`${FILE}#${z.id}`} fill="none" className="pointer-events-none stroke-paper" strokeWidth="3" strokeLinejoin="round" />
          ))}
          <use href={`${FILE}#${at}`} fill="none" className="pointer-events-none stroke-ink" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <ul role="list" className="narrow text-note leading-[1.2]">
          {ZONES.map((z) => (
            <li key={z.id} className="absolute" style={{ left: `${LABEL[z.id][0]}%`, top: `${LABEL[z.id][1]}%` }}>
              <button
                type="button"
                aria-pressed={z.id === at}
                {...pick(z.id)}
                className="-m-1.5 whitespace-nowrap p-1.5 text-left"
              >
                <span className={`hold ${z.id === at ? "font-semibold" : ""}`} data-label={z.name}>
                  {z.name}
                </span>{" "}
                <span className="block font-semibold text-out lg:text-lead lg:leading-none">
                  {z.removed}%<span className="sr-only"> of the error removed</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="italy-words narrow">
        <p className="mb-2 text-note text-mute print:hidden">Pick a zone on the map.</p>
        <p className="text-work font-semibold">{zone.name}</p>
        <p className="mt-3 text-note">Average error over a year</p>
        <div className="mt-2 flex h-12 lg:h-14" aria-hidden="true">
          <span className="flex" style={{ width: `${(100 * zone.day) / WIDEST}%` }}>
            <span className="bg-ink" style={{ width: `${(100 * zone.model) / zone.day}%` }} />
            <span className="flex-1 bg-out" />
          </span>
        </div>
        <p className="mt-3 text-note" aria-live="polite" aria-atomic="true">
          The forecast is off by <b className="font-semibold">{zone.model.toFixed(1)} euros</b> per megawatt hour, the price of the day before by <b className="font-semibold">{zone.day.toFixed(1)}</b>, the price of a week before by <b className="font-semibold">{zone.week.toFixed(1)}</b>.
        </p>
        <Key
          className="mt-3 text-mute"
          items={[
            ["bg-ink", "the error that is left"],
            ["bg-out", "the part the model removes"],
          ]}
        />
        <p className="mt-3 text-note text-mute">A year rebuilt day by day, not forecasts recorded live.</p>
      </div>
    </div>
  )
}
