"use client"

import { useLayoutEffect, useRef } from "react"
import { By } from "@/components/figures/by"
import { commas } from "@/lib/site"

/** The land registry of the province of Viterbo: data/figures/viterbo.json, components/figures/viterbo.tsx. */
const ALL = 677534
/** in a category the law opens, of which a constraint excludes some and the rest is ranked */
const OPEN = 49366
const OUT = 3638
/** large enough for a plant without a neighbour */
const ALONE = 611
const SIDE = Math.round(Math.sqrt(OPEN))

/** n pixels in rows from the top left of a block, and how many rows they took */
function fill(c: CanvasRenderingContext2D, tone: string, x: number, y: number, w: number, from: number, n: number) {
  c.fillStyle = tone
  for (let left = n, at = from; left > 0; ) {
    const col = at % w
    const run = col || left < w ? Math.min(w - col, left) : left - (left % w)
    c.fillRect(x + col, y + Math.floor(at / w), Math.min(run, w), Math.max(1, Math.floor(run / w)))
    at += run
    left -= run
  }
}

/**
 * Every parcel of the province as one pixel: of the screen on a phone, of the page on a wide one. The square is
 * what the law leaves. Until the canvas is there, and without scripts, the same areas are flat blocks.
 */
export function Parcels() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const el = canvas.current!
    const box = el.parentElement!
    const draw = () => {
      const c = el.getContext("2d")
      if (!c) return
      const dpr = window.devicePixelRatio || 1
      const wide = box.clientWidth >= 1024
      /** pixels of the canvas in one of the page */
      const per = wide ? dpr / Math.max(1, Math.floor(dpr)) : dpr
      const w = Math.ceil(box.clientWidth * per)
      const h = Math.ceil(ALL / w)
      el.width = w
      el.height = h
      el.style.width = `${w / per}px`
      el.style.height = box.style.height = `${h / per}px`
      box.style.setProperty("--side", `${SIDE / per}px`)
      const css = getComputedStyle(el)
      const tone = (name: string) => css.getPropertyValue(`--${name}`).trim()
      fill(c, tone("field"), 0, 0, w, 0, ALL)
      const [x, y] = [w - SIDE, h - Math.ceil(OPEN / SIDE)]
      fill(c, tone("ink-area"), x, y, SIDE, 0, OUT)
      fill(c, tone("out"), x, y, SIDE, OUT, OPEN - OUT)
      const small = Math.round(Math.sqrt(ALONE))
      fill(c, tone("ink-area"), w - small, h - Math.ceil(ALONE / small), small, 0, ALONE)
    }
    draw()
    const resized = new ResizeObserver(draw)
    resized.observe(box.parentElement!)
    window.addEventListener("theme", draw)
    return () => {
      resized.disconnect()
      window.removeEventListener("theme", draw)
    }
  }, [])

  const share = `${Math.sqrt(OPEN / ALL) * 100}%`
  return (
    <div>
      <div
        role="img"
        aria-label={`The ${commas(ALL)} parcels of the province of Viterbo, one pixel each. A square at the corner is the ${commas(OPEN)} in a category the law opens: ${commas(OUT)} of them are excluded by a constraint, ${commas(OPEN - OUT)} are left.`}
        className="fall relative h-60 overflow-hidden bg-field [--side:27%] lg:h-[30rem]"
      >
        <span className="absolute bottom-0 right-0 border-ink bg-out" style={{ width: share, height: share, borderTopWidth: `${(OUT / OPEN) * 4}rem` }} />
        <canvas ref={canvas} className="absolute left-0 top-0 bg-paper [image-rendering:pixelated]" />
        <p className="narrow absolute bottom-2 left-[var(--gutter)] text-body leading-tight lg:bottom-5 lg:text-work" aria-hidden="true">
          <b className="font-semibold">{commas(ALL)}</b> parcels go in
        </p>
        <p className="narrow absolute bottom-[calc(var(--side)+0.5rem)] right-2 text-body leading-tight lg:bottom-5 lg:right-[calc(var(--side)+1.25rem)] lg:text-work" aria-hidden="true">
          <b className="font-semibold">{commas(OPEN - OUT)}</b> come out
        </p>
      </div>
      <p className="narrow mx-[var(--gutter)] mt-3 max-w-[46rem] text-note text-mute">
        One pixel is one parcel of the province of Viterbo. The <By day="black" night="white" /> line is {commas(OUT)} that a constraint excludes, the small square the {ALONE} large
        enough for a plant on their own.
      </p>
    </div>
  )
}
