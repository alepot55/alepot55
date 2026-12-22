"use client"

import { useRef, useState } from "react"
import { base } from "@/lib/site"

/** The clip is 1.5 MB, so it loads on click. */
export function Clip() {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <div className="relative bg-ink">
      <video
        ref={video}
        className="block aspect-[1400/792] w-full"
        poster={`${base}/media/splatslam.jpg`}
        preload="none"
        muted
        loop
        playsInline
        controls={started}
        aria-label="A camera flying through a living room rebuilt as 3D Gaussians"
      >
        <source src={`${base}/media/splatslam.mp4`} type="video/mp4" />
      </video>
      {!started && (
        <button
          type="button"
          onClick={() => {
            setStarted(true)
            video.current?.play()
          }}
          className="group absolute inset-0 flex items-end p-4 sm:p-6"
        >
          <span className="flex h-12 items-center gap-3 bg-paper px-5 text-body text-ink group-hover:bg-out group-hover:text-paper">
            <svg viewBox="0 0 10 12" className="h-3.5 w-3" aria-hidden="true">
              <path d="M0 0l10 6-10 6z" fill="currentColor" />
            </svg>
            Play the clip, 17 seconds
          </span>
        </button>
      )}
    </div>
  )
}
