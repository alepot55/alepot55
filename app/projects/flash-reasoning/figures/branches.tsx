"use client"

import { useState, type CSSProperties } from "react"
import { commas } from "@/lib/site"
import { Slide } from "@/components/figures/controls"

const PREFIX = 2048
const SUFFIX = 64
const MOST = 256
const ROW = 5
const HEIGHT = MOST * ROW
// 4,096 bytes per token and layer, so a megabyte holds 256 tokens
const MB = 256

/** The cache of 1 to 256 branches, to scale. Black has to exist, green is the copies that sharing saves. */
export function Branches() {
  const [n, setN] = useState(MOST)
  const copies = n * (PREFIX + SUFFIX)
  const shared = PREFIX + n * SUFFIX
  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${PREFIX + SUFFIX} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="block aspect-[336/195] h-auto w-full lg:aspect-auto lg:h-[calc(var(--room,42rem)-11.25rem)]"
          role="img"
          aria-label={`The cache of ${n} branches drawn to scale: ${commas(copies)} tokens with a copy each, ${commas(shared)} with one shared copy of the prompt.`}
        >
          <rect width={PREFIX + SUFFIX} height={HEIGHT} className="fill-field" />
          <rect width={PREFIX} height={n * ROW} className="fill-out" />
          <rect width={PREFIX} height={ROW} className="fill-ink" />
          <rect x={PREFIX} width={SUFFIX} height={n * ROW} className="fill-ink" />
        </svg>
        {n >= 64 && (
          <span className="narrow absolute left-3 top-3 bg-out px-1.5 py-1 text-note text-paper" aria-hidden="true">
            {n - 1} copies of the prompt, saved
          </span>
        )}
      </div>
      <p className="narrow mt-2 flex justify-between gap-4 text-data text-mute">
        <span>One row is one branch: 2,048 tokens they share</span>
        <span>64 each</span>
      </p>
      <div className="mt-4">
        <Slide label="Branches" text={n} min={1} max={MOST} value={n} onChange={setN} />
      </div>
      <ul role="list" className="narrow mt-1 space-y-2 text-note sm:space-y-1" aria-label="Size of the cache, per layer">
        {(
          [
            ["A copy each", copies],
            ["One shared copy", shared],
          ] as const
        ).map(([name, v]) => (
          // on a phone the bar has a row of its own, or the shared copy would be a pixel
          <li key={name} className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 sm:flex">
            <span className="sm:w-[8.75rem]">{name}</span>
            <span className="whitespace-nowrap sm:order-1">
              {commas(v)} tokens, {commas(v / MB < 100 ? Math.round((v / MB) * 10) / 10 : Math.round(v / MB))} MB
            </span>
            <span
              className="col-span-2 h-3 w-[calc(100%*var(--part))] min-w-px bg-ink sm:w-[calc((100%-20.5rem)*var(--part))]"
              style={{ "--part": v / (MOST * (PREFIX + SUFFIX)) } as CSSProperties}
              aria-hidden="true"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
