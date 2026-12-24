"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Slide } from "@/components/figures/controls"
import { BLOCK, BLOCKS, Blocks, LINE, Store } from "./overrun"
import { commas } from "@/lib/site"

const MOST = BLOCKS * BLOCK

/** The kernel of app/projects/ttsem/figures/overrun.tsx for vectors of n numbers, and what ttsem says of it: it opens the page of ttsem. */
export function PastEnd() {
  const [n, setN] = useState(1000)
  const past = MOST - n
  return (
    <div>
      <Store />
      <div className="mt-6 sm:mt-8" role="img" aria-label={`${BLOCKS} blocks of ${BLOCK} squares, one for each number the kernel writes. ${past} of them fall past the end of a vector of ${commas(n)}.`}>
        <Blocks n={n} across={2} className="overrun-narrow" />
        <Blocks n={n} across={BLOCKS} className="overrun-wide" />
      </div>
      <p className="narrow mt-3 text-note text-mute">
        One square is a number the kernel writes, always in {BLOCKS} blocks of {BLOCK}. In <By day="black" night="white" /> the ones past the end of the vector.
      </p>
      <div className="mt-3 lg:mt-5">
        <Slide label="Length of the vectors" text={commas(n)} min={MOST - BLOCK + 1} max={MOST} value={n} onChange={setN} />
      </div>
      <div className="mt-2 min-h-[10rem] bg-field p-4 font-mono text-data leading-relaxed sm:min-h-[7rem] sm:p-5 xl:min-h-[7.25rem] xl:text-note xl:leading-relaxed" aria-live="polite" aria-atomic="true">
        {past > 0 ? (
          <>
            KernelFault: kernel `add_kernel`, launch 1:
            <br />
            suite_no_mask.py:15: {LINE}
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
