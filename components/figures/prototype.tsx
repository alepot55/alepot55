"use client"

import { useState } from "react"
import { base } from "@/lib/site"

/** The app itself, at the size of a phone. It loads only when asked. */
export function Prototype() {
  const [open, setOpen] = useState(false)
  const size = "block h-[min(47rem,calc(100svh-7rem))] w-full max-w-[24rem]"
  return (
    <div className="flex justify-center bg-field px-4 py-6">
      {open ? (
        <iframe src="https://alepot55.github.io/foodwise.github.io/" title="The Foodwise prototype" className={`${size} bg-paper`} />
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={`group relative overflow-hidden ${size}`}>
          <img src={`${base}/media/foodwise-pantry.webp`} alt="" width={600} height={1298} loading="lazy" decoding="async" className="absolute inset-x-0 top-0 h-auto w-full" />
          <span className="absolute inset-x-4 bottom-4 flex h-12 items-center justify-center bg-ink px-5 text-note text-paper group-hover:bg-out">Open the app here</span>
        </button>
      )}
    </div>
  )
}
