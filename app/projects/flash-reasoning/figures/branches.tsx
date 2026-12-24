"use client"

import { useState } from "react"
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
  const bar = (v: number) => ({ width: `calc((100% - 11rem) * ${v / (MOST * (PREFIX + SUFFIX))})` })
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
        {n >= 40 && (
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
      <ul role="list" className="narrow mt-1 space-y-1 text-data sm:text-note" aria-label="Size of the cache, per layer">
        {[
          { name: "A copy each", v: copies, tone: "bg-ink" },
          { name: "One shared copy", v: shared, tone: "bg-ink" },
        ].map((r) => (
          <li key={r.name} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 sm:grid-cols-[8.75rem_1fr]">
            <span>{r.name}</span>
            <span className="flex items-center gap-2">
              <span className={`h-3 min-w-px ${r.tone}`} style={bar(r.v)} aria-hidden="true" />
              <span className="whitespace-nowrap">
                {commas(r.v)} tokens, {commas(r.v / MB < 100 ? Math.round((r.v / MB) * 10) / 10 : Math.round(r.v / MB))} MB
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
