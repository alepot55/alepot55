"use client"

import { useState } from "react"
import { change } from "@/components/figures/controls"
import { base } from "@/lib/site"

/** The app itself, at the size of a phone. It loads only when asked. */
export function Prototype() {
  const [open, setOpen] = useState(false)
  const app = "https://alepot55.github.io/foodwise.github.io/"
  const still = <img src={`${base}/media/foodwise-pantry.webp`} alt="" width={600} height={1298} loading="lazy" decoding="async" className="shade absolute inset-x-0 top-0 h-auto w-full" />
  const cover = "on-shade absolute inset-x-4 bottom-4 flex h-12 items-center justify-center px-5 text-note transition-colors group-hover:bg-out"
  const size = "block h-[min(47rem,calc(100svh-7rem))] w-full max-w-[24rem]"
  return (
    <div className="flex justify-center bg-field px-4 py-6">
      {/* a phone inside a phone would hold the scroll, so there it opens in its own page */}
      <a href={app} target="_blank" rel="noopener noreferrer" className="group relative block h-[26rem] w-full max-w-[24rem] overflow-hidden md:hidden">
        {still}
        <span className={cover}>Open the app</span>
      </a>
      {open ? (
        <iframe src={app} title="The Foodwise prototype" className={`shade ${size}`} />
      ) : (
        <button type="button" onClick={(e) => change(e, () => setOpen(true))} className={`group relative overflow-hidden max-md:hidden ${size}`}>
          {still}
          <span className={cover}>Open the app here</span>
        </button>
      )}
    </div>
  )
}
