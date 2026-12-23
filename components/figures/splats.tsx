"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Press, Slide } from "@/components/figures/controls"
import { base } from "@/lib/site"

// scripts/figures/splats.py: 11 bytes each, in the order they are painted
const BYTES = 11
const W = 960
const H = 543
const FEWEST = 8
const MOST = 1200
/** the slider is logarithmic: 8 at 0, 1,200 at 100 */
const count = (t: number) => Math.round(FEWEST * (MOST / FEWEST) ** (t / 100))
const STOPS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9]

function paint(canvas: HTMLCanvasElement, data: DataView, n: number) {
  const c = canvas.getContext("2d")
  if (!c) return
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = `rgb(${data.getUint8(0)} ${data.getUint8(1)} ${data.getUint8(2)})`
  c.fillRect(0, 0, W, H)
  for (let i = 0; i < n; i++) {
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
}

/** One frame of the clip rebuilt from flat Gaussians. It builds up once, then the slider has it. */
export function Splats() {
  const [t, setT] = useState(50)
  const canvas = useRef<HTMLCanvasElement>(null)
  const data = useRef<DataView | null>(null)
  const frame = useRef(0)

  const draw = useCallback((at: number) => {
    setT(at)
    if (canvas.current && data.current) paint(canvas.current, data.current, count(at))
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

  useEffect(() => {
    let gone = false
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        fetch(`${base}/media/splats.bin`)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
          .then((b) => {
            if (gone) return
            data.current = new DataView(b)
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) draw(100)
            else build()
          })
          .catch(() => {})
      },
      { threshold: 0.4 },
    )
    near.observe(canvas.current!)
    return () => {
      gone = true
      near.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [draw, build])

  const n = count(t)
  return (
    <div>
      <div className="bleed">
        <canvas ref={canvas} width={W} height={H} className="block h-auto w-full bg-field" role="img" aria-label={`The living room of the clip, approximated with ${n} Gaussians.`} />
      </div>
      <div className="mt-4 grid gap-x-10 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slide
          label="Gaussians"
          text={n.toLocaleString("en-US")}
          min={0}
          max={100}
          step={0.5}
          value={t}
          onChange={(v) => {
            cancelAnimationFrame(frame.current)
            draw(v)
          }}
        />
        <Press onClick={build} className="justify-self-start">
          Build it again
        </Press>
      </div>
      <p className="narrow mt-3 text-note text-mute">
        One frame of the clip, rebuilt in two dimensions for this page. Each Gaussian has a position, a shape, a colour and an opacity, fitted to the image. The thesis does it in
        three.
      </p>
    </div>
  )
}
