"use client"

import { useState, type PointerEvent } from "react"
import { Press, Slide } from "@/components/figures/controls"
import { part, within } from "@/lib/pointer"

/** 100 amounts in cents. What is left over depends on the last two digits only, so any other hundred gives the same bars. */
const FIRST = 6301
const N = 100

const cents = (c: number) => (c / 100).toFixed(2)
/** hundredths of a cent after the last whole one. Integers all the way: cents times percent */
const over = (amount: number, rate: number) => (amount * rate) % 100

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

/** What a product leaves over after the last whole cent, for 100 amounts at one rate. From half a cent up the two programs part. */
export function Pennies() {
  const [amount, setAmount] = useState(6312)
  const [rate, setRate] = useState(22)

  const product = amount * rate
  const down = Math.floor(product / 100)
  const up = Math.floor((product + 50) / 100)
  const left = Array.from({ length: N }, (_, i) => over(FIRST + i, rate))
  const bars = (apart: boolean) => left.map((h, i) => (h >= 50 === apart && h ? `M${i + 0.1} 100V${100 - h}h.8V100z` : "")).join("")
  const apart = left.filter((h) => h >= 50).length
  const at = amount - FIRST

  // a mouse shows what it passes over, a finger what it holds
  const pick = (e: PointerEvent<HTMLDivElement>) => setAmount(FIRST + part(within(e).x, N))

  return (
    <div>
      <dl className="narrow grid grid-cols-2 gap-x-4 sm:max-w-[44rem] sm:grid-cols-3" aria-live="polite" aria-atomic="true">
        <div className="max-sm:col-span-2 max-sm:mb-3 max-sm:flex max-sm:items-baseline max-sm:gap-x-1">
          <dt className="max-sm:text-lead sm:text-note sm:text-mute">
            {cents(amount)} x {cents(rate)}
            <span className="sm:sr-only"> =</span>
          </dt>
          <dd className="text-lead sm:text-page sm:leading-[1.05]">{(product / 10000).toFixed(4)}</dd>
        </div>
        <div>
          <dt className="text-note text-mute">COBOL, rounded: right</dt>
          <Amount value={up} other={down} right />
        </div>
        <div>
          <dt className="text-note text-mute">Java, truncated: {up === down ? "right" : "wrong"}</dt>
          <Amount value={down} other={up} />
        </div>
      </dl>
      <p className="narrow mt-5 flex justify-between gap-4 text-note">
        <span>Left over after the last whole cent</span>
        <span className={`font-semibold ${up === down ? "" : "text-out"}`}>{(over(amount, rate) / 100).toFixed(2)} of a cent</span>
      </p>
      <div className="relative mt-3 pl-11">
        <div
          className="relative h-52 cursor-crosshair touch-pan-y select-none bg-field lg:h-[calc(var(--room,36rem)-17rem)]"
          onPointerDown={pick}
          onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons ? pick(e) : undefined)}
        >
          <svg
            viewBox={`0 0 ${N} 100`}
            preserveAspectRatio="none"
            className="block size-full"
            role="img"
            aria-label={`What 100 amounts from ${cents(FIRST)} to ${cents(FIRST + N - 1)} leave over at the rate ${cents(rate)}. For ${apart} of them it is half a cent or more, and the two programs give a different cent.`}
          >
            <path d={bars(false)} className="fill-rest" />
            <path d={bars(true)} className="fill-out" />
            <path d={`M0 50H${N}`} className="stroke-ink" vectorEffect="non-scaling-stroke" />
          </svg>
          <span
            className="pointer-events-none absolute bottom-0 outline outline-2 outline-ink"
            style={{ left: `${at}%`, width: `${100 / N}%`, height: `${left[at]}%` }}
            aria-hidden="true"
          />
        </div>
        {["1 cent", "half", "0"].map((name, i) => (
          <span key={name} className="absolute left-0 w-9 -translate-y-1/2 text-right text-data text-mute narrow" style={{ top: `${i * 50}%` }} aria-hidden="true">
            {name}
          </span>
        ))}
      </div>
      <p className="narrow mt-1.5 flex justify-between pl-11 text-data text-mute" aria-hidden="true">
        <span>{cents(FIRST)}</span>
        <span>{cents(FIRST + N - 1)}</span>
      </p>
      <p className="narrow mt-2 text-note">
        A bar is one amount. On the green ones, <span className="font-semibold">{apart}</span> of {N}, COBOL adds a cent and Java does not.
      </p>
      <div className="mt-3 grid gap-x-10 sm:grid-cols-2">
        <Slide label="Rate" text={cents(rate)} min={1} max={99} value={rate} onChange={setRate} />
        <div className="mt-2 flex gap-2 sm:self-end sm:pb-1">
          <Press disabled={at === 0} onClick={() => setAmount(amount - 1)} className="flex-1">
            One cent less
          </Press>
          <Press disabled={at === N - 1} onClick={() => setAmount(amount + 1)} className="flex-1">
            One cent more
          </Press>
        </div>
      </div>
    </div>
  )
}
