"use client"

import { useState } from "react"
import { change } from "@/components/figures/controls"
import { base } from "@/lib/site"

const APP = "https://alepot55.github.io/foodwise.github.io/"

/** The app itself, at the size of a phone. It loads only when asked. A phone inside a phone would hold the scroll, so there it opens in its own page. */
export function Prototype() {
  const [open, setOpen] = useState(false)
  const size = "block h-[min(47rem,calc(100svh-7rem))] w-full max-w-[24rem]"
  return (
    <>
      <a href={APP} target="_blank" rel="noopener noreferrer" className="narrow flex min-h-12 items-center justify-center border border-ink text-note active:bg-ink active:text-paper md:hidden">
        Open the app
      </a>
      <div className="flex justify-center bg-field px-4 py-6 max-md:hidden">
        {open ? (
          <iframe src={APP} title="The Foodwise prototype" className={`shade ${size}`} />
        ) : (
          <button type="button" onClick={(e) => change(e, () => setOpen(true))} className={`group relative overflow-hidden ${size}`}>
            {/* the screen it opens on */}
            <img src={`${base}/media/foodwise-cook.webp`} alt="" width={600} height={1298} loading="lazy" decoding="async" className="shade absolute inset-x-0 top-0 h-auto w-full" />
            <span className="on-shade absolute inset-x-4 bottom-4 flex h-12 items-center justify-center px-5 text-note transition-colors group-hover:bg-out">Open the app here</span>
          </button>
        )}
      </div>
    </>
  )
}
