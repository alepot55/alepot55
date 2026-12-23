"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"
import { Grid } from "@/components/figures/grids"

// the last stage of the classifier sees 32 pixels as one cell. Recall is the baseline classifier's.
const IMAGES = {
  "120": { cell: 38.4, recall: 28 },
  "60": { cell: 19.2, recall: 57 },
  "30": { cell: 9.6, recall: 75 },
}
type Image = keyof typeof IMAGES

/** One scene of 210 metres at three resolutions: the cell the classifier can point at. */
export function Cells() {
  const [at, setAt] = useState<Image>("120")
  const { cell, recall } = IMAGES[at]
  return (
    <div className="max-w-[max(20rem,calc(100svh-15rem))]">
      <div role="img" aria-label={`A scene of 210 metres cut in cells of ${cell} metres, with an object of 7.5 metres in one of them.`}>
        <Grid cell={cell} />
      </div>
      <div className="mt-3">
        <Choice
          label="Resolution of the image"
          value={at}
          onChange={setAt}
          options={[
            ["120", "120 cm"],
            ["60", "60 cm"],
            ["30", "30 cm"],
          ]}
        />
      </div>
      <p className="narrow mt-3 text-note" aria-live="polite">
        One cell is <span className="font-semibold">{cell} metres</span> wide. The tenth of the image the classifier marks most holds{" "}
        <span className="font-semibold">{recall} percent</span> of the objects.
      </p>
    </div>
  )
}
