"use client"

import { useState } from "react"
import { Genres, NAMES, ROWS } from "@/components/figures/genres"

/** The same table, one genre at a time: a tap on a row says what the network heard in its 200 clips. */
export function Heard() {
  const [genre, setGenre] = useState(NAMES.indexOf("Rock"))
  const others = ROWS[genre]
    .map((n, i) => ({ n, i }))
    .filter((h) => h.n > 0 && h.i !== genre)
    .sort((a, b) => b.n - a.n)
  const last = others.length - 1
  return (
    <div>
      <Genres at={genre} pick={setGenre} />
      {/* as tall as the longest list, so the page does not move */}
      <p className="mt-4 min-h-[6.4em] max-w-read sm:min-h-[4.9em]" aria-live="polite">
        <span className="font-semibold text-out">
          {NAMES[genre]}: {ROWS[genre][genre]} clips of 200 right.
        </span>{" "}
        {others.length > 0 && `Heard as ${others.map(({ n, i }, k) => `${k === last && k ? "and " : ""}${NAMES[i].toLowerCase()} ${n}`).join(", ")}.`}
      </p>
      <p className="narrow text-data text-mute">Each row is 200 clips of one genre, each column the genre the network gave them. Tap a row.</p>
    </div>
  )
}
