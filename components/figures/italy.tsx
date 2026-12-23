"use client"

import { useState } from "react"
import { Key } from "@/components/figures/controls"
import data from "@/data/figures/zones.json"
import { base } from "@/lib/site"

const FILE = `${base}/figures/outlines.svg`
const [x0, y0, x1, y1] = data.box
const BOX = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`

const zones = data.zones.map((z) => ({ id: z.id, name: z.name, model: z.mae, naive: z.mae / z.rmae, removed: Math.round((1 - z.rmae) * 100), level: z.level }))
const WIDEST = Math.max(...zones.map((z) => z.naive))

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
 * The seven zones of the market, large, each one its own gauge: the green part of its area is the share of the weekly
 * naive's error that the model removes, one hour ahead. The zone the reader picks says its error in euros beside the map.
 */
export function Italy() {
  const [at, setAt] = useState("NORD")
  const zone = zones.find((z) => z.id === at)!
  return (
    <div className="italy">
      <div className="italy-map relative">
        <svg viewBox={BOX} className="block h-auto w-full overflow-visible" role="img" aria-label={`Map of Italy in seven power bidding zones. Error removed, compared with the price of a week before: ${zones.map((z) => `${z.name} ${z.removed}%`).join(", ")}.`}>
          {zones.map((z) => (
            <g key={z.id} onClick={() => setAt(z.id)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(z.id)} className="cursor-pointer">
              <clipPath id={`gauge-${z.id}`}>
                <rect x={x0} y={z.level} width={x1 - x0} height={y1 - z.level} />
              </clipPath>
              <use href={`${FILE}#${z.id}`} className={`transition-colors duration-200 ${z.id === at ? "fill-rest" : "fill-line"}`} />
              <g clipPath={`url(#gauge-${z.id})`}>
                <use href={`${FILE}#${z.id}`} className="fill-out" />
              </g>
            </g>
          ))}
          <use href={`${FILE}#${at}`} fill="none" className="pointer-events-none stroke-ink" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <ul role="list" className="narrow text-note leading-[1.2]">
          {zones.map((z) => (
            <li key={z.id} className="absolute" style={{ left: `${LABEL[z.id][0]}%`, top: `${LABEL[z.id][1]}%` }}>
              <button
                type="button"
                aria-pressed={z.id === at}
                aria-label={`${z.name}, ${z.removed} percent of the error removed`}
                onClick={() => setAt(z.id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setAt(z.id)}
                className="-m-1.5 whitespace-nowrap p-1.5 text-left"
              >
                <span className={`hold ${z.id === at ? "font-semibold" : ""}`} data-label={z.name}>
                  {z.name}
                </span>
                <span className="block font-semibold text-out lg:text-lead lg:leading-none">{z.removed}%</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="italy-words narrow" aria-live="polite">
        <p className="text-work font-semibold">{zone.name}</p>
        <p className="mt-3 text-note">Average error one hour ahead</p>
        <div className="mt-2 flex h-12 lg:h-14" aria-hidden="true">
          <span className="flex" style={{ width: `${(100 * zone.naive) / WIDEST}%` }}>
            <span className="bg-ink" style={{ width: `${(100 * zone.model) / zone.naive}%` }} />
            <span className="flex-1 bg-out" />
          </span>
        </div>
        <p className="mt-3 text-note">
          The forecast is off by <b className="font-semibold">{zone.model.toFixed(1)} euros</b> per megawatt hour, the price of a week before by <b className="font-semibold">{zone.naive.toFixed(1)}</b>.
        </p>
        <Key
          className="mt-3 text-mute"
          items={[
            ["bg-ink", "the error that is left"],
            ["bg-out", "the part the model removes"],
          ]}
        />
        <p className="mt-3 text-note text-mute">Pick a zone on the map.</p>
      </div>
    </div>
  )
}

const DAYS = [
  { day: "First day", tone: "fill-ink", bar: "bg-ink" },
  { day: "Second day", tone: "fill-rest", bar: "bg-rest" },
  { day: "Third day", tone: "fill-out", bar: "bg-out" },
  { day: "Fourth day", tone: "fill-out", bar: "bg-out" },
]

/**
 * The 96 hours of a forecast, a day to a map, against the price of the day before: which of the two does better. No number
 * is given, because the report with the errors by day is not public: the write-up says who is ahead, and so does this.
 */
export function Days() {
  return (
    <div>
      <ol className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4 sm:gap-x-6">
        {DAYS.map((d) => (
          <li key={d.day}>
            <p className="narrow mb-3 text-note font-semibold">{d.day}</p>
            <svg viewBox={BOX} className={`block h-auto w-full ${d.tone}`} aria-hidden="true">
              {zones.map((z) => (
                <use key={z.id} href={`${FILE}#${z.id}`} />
              ))}
            </svg>
            <span className="mt-4 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-px" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <span key={i} className={`h-4 ${d.bar}`} />
              ))}
            </span>
          </li>
        ))}
      </ol>
      <Key
        className="mt-5"
        items={[
          ["bg-ink", "the price of the day before does better"],
          ["bg-rest", "the model is not ahead in every zone yet"],
          ["bg-out", "the model is ahead in all seven"],
        ]}
      />
      <p className="narrow mt-2 text-note text-mute">One mark under a map is one hour, 96 in all.</p>
    </div>
  )
}
