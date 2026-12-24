"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { Press, Slide } from "@/components/figures/controls"
import { calm } from "@/lib/fade"
import { base, commas } from "@/lib/site"

// scripts/figures/splats.py: 11 bytes each, in the order they are painted
const BYTES = 11
const W = 960
const H = 543
const FEWEST = 8
const MOST = 1200
/** the slider is logarithmic: 8 at 0, 1,200 at 100 */
const count = (t: number) => Math.round(FEWEST * (MOST / FEWEST) ** (t / 100))
/** where the slider stands with less motion, when nothing builds up: 162, with the room there and the pictures on its walls not yet */
const HALFWAY = 60
const STOPS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9]
/** the pictures kept on the way up, so that going back starts from the nearest one */
const KEPT = [0, 75, 150, 300, 500, 700, 900]

/** Gaussians `from` to `to`, on top of the ones already there */
function paint(c: CanvasRenderingContext2D, data: DataView, from: number, to: number) {
  for (let i = from; i < to; i++) {
    const o = 3 + i * BYTES
    const x = (data.getUint16(o) / 65535) * 3 - 0.6
    const y = (data.getUint16(o + 2) / 65535) * 2.2 - 0.6
    const sx = Math.exp((data.getUint8(o + 4) / 255) * 6 - 5.7) * H
    const sy = Math.exp((data.getUint8(o + 5) / 255) * 6 - 5.7) * H
    const turn = (data.getUint8(o + 6) / 256) * Math.PI
    const rgb = `${data.getUint8(o + 7)} ${data.getUint8(o + 8)} ${data.getUint8(o + 9)}`
    const alpha = data.getUint8(o + 10) / 255
    c.setTransform(Math.cos(turn) * sx, Math.sin(turn) * sx, -Math.sin(turn) * sy, Math.cos(turn) * sy, x * H, y * H)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 3)
    for (const s of STOPS) g.addColorStop(s, `rgb(${rgb} / ${(alpha * Math.exp(-0.5 * (s * 3) ** 2)).toFixed(4)})`)
    g.addColorStop(1, `rgb(${rgb} / 0)`)
    c.fillStyle = g
    c.fillRect(-3, -3, 6, 6)
  }
  c.setTransform(1, 0, 0, 1, 0, 0)
}

/** One frame of the clip rebuilt from flat Gaussians. It builds up once, then the slider has it. */
export function Splats() {
  // until something is painted the finished picture is what there is: on paper, and without scripts
  const [t, setT] = useState(100)
  const [failed, setFailed] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const data = useRef<DataView | null>(null)
  const frame = useRef(0)

  const shown = useRef(-1)
  const kept = useRef(new Map<number, HTMLCanvasElement>())

  const draw = useCallback((at: number) => {
    setT(at)
    const d = data.current
    const c = canvas.current?.getContext("2d")
    const n = count(at)
    if (!c || !d || n === shown.current) return
    // each one lies over the ones before it, so more of them is only the new ones
    let from = shown.current
    if (from < 0) {
      c.fillStyle = `rgb(${d.getUint8(0)} ${d.getUint8(1)} ${d.getUint8(2)})`
      c.fillRect(0, 0, W, H)
      from = 0
    } else if (n < from) {
      from = KEPT.findLast((k) => k <= n)!
      c.drawImage(kept.current.get(from)!, 0, 0)
    }
    for (const stop of [...KEPT.filter((k) => k >= from && k <= n), n]) {
      paint(c, d, from, stop)
      from = stop
      if (KEPT.includes(stop) && !kept.current.has(stop)) {
        const copy = document.createElement("canvas")
        copy.width = W
        copy.height = H
        copy.getContext("2d")?.drawImage(c.canvas, 0, 0)
        kept.current.set(stop, copy)
      }
    }
    shown.current = n
  }, [])

  const build = useCallback(() => {
    cancelAnimationFrame(frame.current)
    const from = performance.now()
    const step = (now: number) => {
      const at = Math.min(100, ((now - from) / 4000) * 100)
      draw(at)
      if (at < 100) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }, [draw])

  /** the numbers did not arrive: the finished picture stands in their place, and the slider says so */
  const lost = useCallback(() => {
    setT(100)
    setFailed(true)
  }, [])

  const load = useCallback(async () => {
    if (data.current) return
    const r = await fetch(`${base}/media/splats.bin`)
    if (!r.ok) throw new Error(String(r.status))
    data.current = new DataView(await r.arrayBuffer())
    setFailed(false)
  }, [])

  useEffect(() => {
    const still = calm()
    let gone = false
    let begun: Promise<void> | null = null
    /** the numbers and the first shapes, once. A jump down the page calls the two observers in any order */
    const begin = () =>
      (begun ??= load().then(
        () => (gone ? undefined : draw(still ? HALFWAY : 0)),
        lost,
      ))
    // they come a screen ahead, and the rest waits for a reader
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        begin()
      },
      { rootMargin: "100% 0px" },
    )
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        begin().then(() => !gone && data.current && build())
      },
      { threshold: 0.4 },
    )
    near.observe(canvas.current!)
    if (!still) seen.observe(canvas.current!)
    return () => {
      gone = true
      near.disconnect()
      seen.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [draw, build, load, lost])

  const n = count(t)
  return (
    <div>
      <div className="bleed md:max-w-[max(20rem,calc((100svh-12rem)*1.77))]">
        <noscript dangerouslySetInnerHTML={{ __html: "<style>.splats{background-image:var(--still)}</style>" }} />
        <canvas
          ref={canvas}
          width={W}
          height={H}
          className="splats block h-auto w-full"
          data-failed={failed || undefined}
          style={{ "--still": `url(${base}/media/splats.webp)` } as CSSProperties}
          role="img"
          aria-label={`The living room of the clip, approximated with ${n} Gaussians.`}
        />
      </div>
      <div className="mt-4 grid gap-x-10 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slide
          label="Gaussians"
          text={commas(n)}
          min={0}
          max={100}
          step={0.5}
          value={t}
          onChange={(v) => {
            cancelAnimationFrame(frame.current)
            setT(v)
            load().then(() => draw(v), lost)
          }}
        />
        <Press onClick={() => load().then(build, lost)} className="justify-self-start">
          Build it again
        </Press>
      </div>
      <p className="narrow mt-3 text-note text-mute">
        One frame of the clip, rebuilt in two dimensions for this page: the more Gaussians, the closer to the frame. The thesis does it in three.
      </p>
    </div>
  )
}
