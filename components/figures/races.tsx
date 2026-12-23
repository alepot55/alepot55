"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Choice } from "@/components/figures/controls"
import { area } from "@/components/figures/field"

const PROGRAMS = 9372
const RACES = 1435
const ROWS = 66
const COLS = PROGRAMS / ROWS

/** The programs the race detector ran, as compiled and with every barrier taken out. */
export function Races() {
  const [mode, setMode] = useState<"as-is" | "stripped">("stripped")
  const off = mode === "as-is"
  return (
    <div>
      <Choice
        label="The programs"
        value={mode}
        onChange={setMode}
        options={[
          ["as-is", "As compiled"],
          ["stripped", "Every barrier taken out"],
        ]}
      />
      <svg viewBox={`0 0 ${COLS} ${ROWS}`} className="wipe mt-5 block h-auto w-full" role="img" aria-label="9,372 compiled programs. None has a race as compiled, and 1,435 have one when every barrier is taken out.">
        <defs>
          <pattern id="race-cell" width="1" height="1" patternUnits="userSpaceOnUse">
            <rect width="0.76" height="0.76" />
          </pattern>
          <mask id="race-mask" style={{ maskType: "alpha" }}>
            <rect width={COLS} height={ROWS} fill="url(#race-cell)" />
          </mask>
        </defs>
        <g mask="url(#race-mask)">
          <path d={area(0, PROGRAMS, ROWS)} className="fill-out" />
          <path d={area(0, RACES, ROWS)} className={`fill-ink transition-opacity duration-300 ${off ? "opacity-0" : ""}`} />
        </g>
      </svg>
      <p className="narrow mt-3 text-note" aria-live="polite">
        <span className="font-semibold">{off ? "0" : "1,435"}</span> of 9,372 programs with a race
        <span className="text-mute">{off ? "." : <>, in <By day="black" night="white" />.</>}</span>
      </p>
    </div>
  )
}
