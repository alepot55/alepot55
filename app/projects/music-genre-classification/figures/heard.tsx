"use client"

import { useRef, useState } from "react"
import { Genres, NAMES, ROWS } from "./genres"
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
      {/* on a wide screen the words stand beside the row they are about, and higher where they would go under the table */}
      <div className="xl:flex xl:flex-col">
        <p className="narrow mt-3 shrink-0 text-data text-mute xl:mt-0 xl:h-20 xl:pt-6">Each row is 200 clips of one genre, each column the genre the network gave them. Choose a row.</p>
        <span className="max-xl:hidden" style={{ flexBasis: `calc((100% - 1.25rem) * ${(genre + 0.5) / NAMES.length} - 4.5rem)` }} />
        {/* under the table it is as tall as the longest list, so the page does not move */}
        <p className="mt-3 min-h-[6.7em] max-w-read shrink-0 sm:min-h-[5.2em] xl:mt-0 xl:min-h-0" aria-live="polite" aria-atomic="true">
          <span className="font-semibold text-out">
            {NAMES[genre]}: {ROWS[genre][genre]} clips of 200 right.
          </span>{" "}
          {others.length > 0 && `Heard as ${others.map(({ n, i }, k) => `${k === last && k ? "and " : ""}${NAMES[i].toLowerCase()}\u00a0${n}`).join(", ")}.`}
        </p>
      </div>
    </div>
  )
}
