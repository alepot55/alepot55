"use client"

import { useState, type CSSProperties } from "react"
import { Slide } from "@/components/figures/controls"
import { LAZY, base } from "@/lib/site"

const picture = "block aspect-[960/543] w-full"

/** The same Gaussians twice, one picture over the other: as points, up to the line, and painted whole after it. */
export function Compare() {
  const [at, setAt] = useState(50)
  return (
    <div>
      <div className="bleed md:max-w-[max(20rem,calc((100svh-12rem)*1.77))]">
        <div className="relative overflow-hidden bg-field" style={{ "--cut": `${at}%` } as CSSProperties}>
          <img src={`${base}/figures/points.svg`} alt="A living room as 1,200 coloured points, with empty space between them" width={960} height={543} {...LAZY} className={picture} />
          <img
            src={`${base}/media/splats.webp`}
            alt="The same 1,200 points with the size, the shape and the opacity of a Gaussian each: the room closes up and looks like a photograph out of focus"
            width={960}
            height={543}
            {...LAZY}
            className={`${picture} absolute inset-0 [clip-path:inset(0_0_0_var(--cut))]`}
          />
          <span className="absolute inset-y-0 left-[var(--cut)] w-[2px] -translate-x-1/2 bg-ink" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-3">
        <Slide label="Points, up to the line" text="Gaussians, after it" min={0} max={100} value={at} onChange={setAt} />
      </div>
      <p className="narrow mt-1 text-note text-mute">One frame of the clip, rebuilt in two dimensions for this page: 1,200 Gaussians, and the same 1,200 with only a centre and a colour.</p>
    </div>
  )
}
