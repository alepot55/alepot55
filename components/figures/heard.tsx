"use client"

import { useRef, useState } from "react"
import { Genres, NAMES, ROWS } from "@/components/figures/genres"
import { dissolve } from "@/lib/fade"

/** The same table, one genre at a time: a tap on a row says what the network heard in its 200 clips. */
export function Heard() {
  const [genre, setGenre] = useState(NAMES.indexOf("Rock"))
  const table = useRef<HTMLDivElement>(null)
  const others = ROWS[genre]
    .map((n, i) => ({ n, i }))
    .filter((h) => h.n > 0 && h.i !== genre)
    .sort((a, b) => b.n - a.n)
  const last = others.length - 1
  return (
    <div ref={table} className="relative xl:grid xl:grid-cols-[minmax(0,calc(var(--room)-0.5rem))_minmax(13rem,1fr)] xl:gap-x-8">
      <Genres at={genre} pick={(g) => g !== genre && dissolve(table.current, () => setGenre(g))} />
      <div>
        {/* as tall as the longest list, so the page does not move */}
      <p className="mt-4 min-h-[6.7em] max-w-read sm:min-h-[5.2em] xl:mt-6 xl:min-h-[14em]" aria-live="polite">
        <span className="font-semibold text-out">
          {NAMES[genre]}: {ROWS[genre][genre]} clips of 200 right.
        </span>{" "}
        {others.length > 0 && `Heard as ${others.map(({ n, i }, k) => `${k === last && k ? "and " : ""}${NAMES[i].toLowerCase()} ${n}`).join(", ")}.`}
      </p>
      <p className="narrow text-data text-mute">Each row is 200 clips of one genre, each column the genre the network gave them. Tap a row.</p>
      </div>
    </div>
  )
}
