"use client"

import { useState } from "react"
import { base } from "@/lib/site"

/** The clip is 1.5 MB, so it loads on click, and the still in its place when it comes near. */
export function Clip() {
  const [playing, setPlaying] = useState(false)
  const size = "block aspect-[1400/792] w-full bg-ink object-cover"
  if (playing)
    return (
      <div className="bleed">
      <video
        className={size}
        poster={`${base}/media/splatslam.webp`}
        autoPlay
        muted
        loop
        playsInline
        controls
        aria-label="A camera flying through a living room rebuilt as 3D Gaussians"
      >
        <source src={`${base}/media/splatslam.mp4`} type="video/mp4" />
      </video>
      </div>
    )
  return (
    <div className="bleed relative">
      <img
        src={`${base}/media/splatslam.webp`}
        alt="A living room rebuilt as 3D Gaussians, seen from a viewpoint where the camera never was"
        width={1400}
        height={792}
        loading="lazy"
        decoding="async"
        className={size}
      />
      <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 flex items-end p-4 sm:p-6">
        <span className="flex h-12 items-center gap-3 bg-paper px-5 text-ink group-hover:bg-out group-hover:text-paper">
          <svg viewBox="0 0 10 12" className="h-3.5 w-3" aria-hidden="true">
            <path d="M0 0l10 6-10 6z" fill="currentColor" />
          </svg>
          Play the clip, 17 seconds
        </span>
      </button>
    </div>
  )
}
