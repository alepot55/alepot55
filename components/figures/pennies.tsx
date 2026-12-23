"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { Slide } from "@/components/figures/controls"

const COLS = 125
const ROWS = 80
const N = COLS * ROWS

/** 10,000 amounts, from 0.01 to 100.00, at one rate. Integers all the way: cents times percent. */
export function Pennies() {
  const [amount, setAmount] = useState(6312)
  const [rate, setRate] = useState(22)
  const canvas = useRef<HTMLCanvasElement>(null)

  const product = amount * rate
  const down = Math.floor(product / 100)
  const up = Math.floor((product + 50) / 100)
  let apart = 0
  for (let a = 1; a <= N; a++) if ((a * rate) % 100 >= 50) apart++

  useEffect(() => {
    const c = canvas.current?.getContext("2d")
    if (!c) return
    const image = c.createImageData(COLS, ROWS)
    for (let i = 0; i < N; i++) {
      const [r, g, b] = ((i + 1) * rate) % 100 >= 50 ? [0, 133, 74] : [237, 237, 237]
      image.data.set([r, g, b, 255], i * 4)
    }
    c.putImageData(image, 0, 0)
  }, [rate])

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const col = Math.min(COLS - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * COLS)))
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * ROWS)))
    setAmount(row * COLS + col + 1)
  }

  const cents = (c: number) => (c / 100).toFixed(2)
  const at = amount - 1

  return (
    <div>
      <dl className="narrow grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1">
        <dt className="text-note text-mute">Input</dt>
        <dd className="text-lead sm:text-work">
          {cents(amount)} x {cents(rate)} = {(product / 10000).toFixed(4)}
        </dd>
        <dt className="text-note text-mute">COBOL, rounded</dt>
        <dd className="text-lead sm:text-work">{cents(up)}</dd>
        <dt className="text-note text-mute">Java, truncated</dt>
        <dd className={`text-lead sm:text-work ${up !== down ? "text-out" : ""}`}>
          {cents(down)}
          {up !== down && <span className="text-note">, one cent less</span>}
        </dd>
      </dl>
      <div className="relative mt-4 cursor-crosshair touch-pan-y bg-field" onPointerDown={pick} onPointerMove={(e) => (e.pointerType === "mouse" ? pick(e) : undefined)}>
        <canvas
          ref={canvas}
          width={COLS}
          height={ROWS}
          className="block h-auto w-full [image-rendering:pixelated]"
          role="img"
          aria-label={`10,000 amounts from 0.01 to 100.00 at the rate ${cents(rate)}. On ${apart.toLocaleString("en-US")} of them the two programs give a different cent.`}
        />
        <span
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 border-2 border-ink"
          style={{ left: `${(((at % COLS) + 0.5) / COLS) * 100}%`, top: `${((Math.floor(at / COLS) + 0.5) / ROWS) * 100}%` }}
          aria-hidden="true"
        />
      </div>
      <p className="narrow mt-2 text-note">
        One square is one amount, from 0.01 to 100.00. On the green ones, <span className="font-semibold">{apart.toLocaleString("en-US")}</span> of 10,000, the two programs differ
        by a cent.
      </p>
      <div className="mt-3 grid gap-x-10 sm:grid-cols-2">
        <Slide label="Amount" text={cents(amount)} min={1} max={N} value={amount} onChange={setAmount} />
        <Slide label="Rate" text={cents(rate)} min={1} max={99} value={rate} onChange={setRate} />
      </div>
    </div>
  )
}
