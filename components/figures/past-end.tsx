"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Slide } from "@/components/figures/controls"
import { area } from "@/components/figures/field"
import { commas } from "@/lib/site"

const BLOCK = 256
const ROWS = 16
const COLS = 80

/** The kernel of the write-up: blocks of 256 values, no mask on the store, vectors of n. */
export function PastEnd() {
  const [n, setN] = useState(1000)
  const programs = Math.ceil(n / BLOCK)
  const written = programs * BLOCK
  const past = written - n
  return (
    <div>
      <svg viewBox={`0 0 ${COLS} ${ROWS}`} className="block h-auto w-full" role="img" aria-label={`${programs} blocks of 256 values. ${past} of them fall past the end of a vector of ${n}.`}>
        <defs>
          <pattern id="past-cell" width="1" height="1" patternUnits="userSpaceOnUse">
            <rect width="0.78" height="0.78" />
          </pattern>
          <mask id="past-mask" style={{ maskType: "alpha" }}>
            <rect width={COLS} height={ROWS} fill="url(#past-cell)" />
          </mask>
        </defs>
        <g mask="url(#past-mask)">
          <path d={area(0, n, ROWS)} className="fill-out" />
          <path d={area(n, written, ROWS)} className="fill-ink" />
        </g>
        <path d={[1, 2, 3, 4].map((k) => `M${(k * BLOCK) / ROWS - 0.11} 0V${ROWS}`).join("")} className="stroke-paper" strokeWidth="0.6" />
      </svg>
      <p className="narrow mt-2 text-data text-mute">Each group of 256 squares is what one program writes. Green is inside the vector, <By day="black" night="white" /> past its end.</p>
      <div className="mt-5">
        <Slide label="Length of the vectors" text={commas(n)} min={769} max={1280} value={n} onChange={setN} />
      </div>
      <div className="mt-2 min-h-[10rem] bg-field p-4 font-mono text-data leading-relaxed sm:min-h-[7rem] sm:p-5" aria-live="polite">
        {past > 0 ? (
          <>
            KernelFault: kernel `add_kernel`, launch 1:
            <br />
            suite_no_mask.py:15: tl.store(out_ptr + offs, x + y)
            <br />
            writes {past} element(s) past the end of the tensor passed as out_ptr.
          </>
        ) : (
          "No fault: the last block ends where the vector does."
        )}
      </div>
    </div>
  )
}
