"use client"

import { useEffect, useRef, useState, type MouseEvent } from "react"
import { Press, Slide } from "@/components/figures/controls"
import { commas } from "@/lib/site"

const COLS = 125
const ROWS = 80
const N = COLS * ROWS

const cents = (c: number) => (c / 100).toFixed(2)

/** An amount, marked from the first digit where the other program has another one: green if it is the right one, underlined if it is not. */
function Amount({ value, other, right }: { value: number; other: number; right?: boolean }) {
  const [a, b] = [cents(value), cents(other).padStart(cents(value).length)]
  let same = 0
  while (same < a.length && a[same] === b[b.length - a.length + same]) same++
  return (
    <dd className="text-page leading-[1.05]">
      {a.slice(0, same)}
      <span className={right ? "text-out" : "lost"}>{a.slice(same)}</span>
    </dd>
  )
}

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
    // only the green ones: the others are the ground under the canvas, which the page can change
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(getComputedStyle(c.canvas).getPropertyValue("--out").slice(i, i + 2), 16))
    const image = c.createImageData(COLS, ROWS)
    for (let i = 0; i < N; i++) if (((i + 1) * rate) % 100 >= 50) image.data.set([r, g, b, 255], i * 4)
    c.putImageData(image, 0, 0)
  }, [rate])

  const pick = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const col = Math.min(COLS - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * COLS)))
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * ROWS)))
    setAmount(row * COLS + col + 1)
  }

  const at = amount - 1

  return (
    <div>
      <p className="narrow text-lead sm:text-work">
        {cents(amount)} x {cents(rate)} = {(product / 10000).toFixed(4)}
      </p>
      <dl className="narrow mt-3 grid grid-cols-2 gap-x-4 sm:max-w-[30rem]" aria-live="polite">
        <div>
          <dt className="text-note text-mute">COBOL, rounded: right</dt>
          <Amount value={up} other={down} right />
        </div>
        <div>
          <dt className="text-note text-mute">Java, truncated: {up === down ? "right too" : "one cent lost"}</dt>
          <Amount value={down} other={up} />
        </div>
      </dl>
      <div className="relative mt-5 max-w-[max(20rem,calc((var(--room,100svh+4rem)-16rem)*1.5625))] cursor-crosshair select-none bg-field" onClick={pick} onPointerMove={(e) => (e.pointerType === "mouse" ? pick(e) : undefined)}>
        <canvas
          ref={canvas}
          width={COLS}
          height={ROWS}
          className="block h-auto w-full [image-rendering:pixelated]"
          role="img"
          aria-label={`10,000 amounts from 0.01 to 100.00 at the rate ${cents(rate)}. On ${commas(apart)} of them the two programs give a different cent.`}
        />
        <span
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 border-2 border-ink"
          style={{ left: `${(((at % COLS) + 0.5) / COLS) * 100}%`, top: `${((Math.floor(at / COLS) + 0.5) / ROWS) * 100}%` }}
          aria-hidden="true"
        />
      </div>
      <p className="narrow mt-2 text-note">
        One square is one amount, from 0.01 to 100.00. On the green ones, <span className="font-semibold">{commas(apart)}</span> of 10,000, the two programs differ
        by a cent.
      </p>
      <div className="mt-3 grid gap-x-10 sm:grid-cols-2">
        <Slide label="Rate" text={cents(rate)} min={1} max={99} value={rate} onChange={setRate} />
        <div className="mt-2 flex gap-2 sm:self-end sm:pb-1">
          <Press disabled={amount === 1} onClick={() => setAmount(amount - 1)} className="flex-1">
            One cent less
          </Press>
          <Press disabled={amount === N} onClick={() => setAmount(amount + 1)} className="flex-1">
            One cent more
          </Press>
        </div>
      </div>
    </div>
  )
}
