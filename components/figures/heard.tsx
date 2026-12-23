"use client"

import { useState } from "react"
import data from "@/data/figures/genres.json"

const NAMES = data.labels.map((l) => (l === "hiphop" ? "Hip hop" : l[0].toUpperCase() + l.slice(1)))

/** One row of the table above at a time: what the network called the 200 clips of a genre. */
export function Heard() {
  const [genre, setGenre] = useState(NAMES.indexOf("Rock"))
  const heard = data.rows[genre].map((n, i) => ({ n, i })).filter((h) => h.n > 0).sort((a, b) => b.n - a.n)
  return (
    <div className="narrow text-note">
      <div role="group" aria-label="Genre" className="flex flex-wrap gap-x-5">
        {NAMES.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === genre}
            onClick={() => setGenre(i)}
            className={`h-11 border-b-2 transition-colors duration-150 ${i === genre ? "border-ink" : "border-transparent text-mute hover:text-ink"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="mt-5 min-h-[2.9em] sm:min-h-0" aria-live="polite">
        200 clips of {NAMES[genre].toLowerCase()}, and the genre the network gave them
      </p>
      {/* as tall as the longest list, so the page does not move */}
      <ul role="list" className="mt-3 min-h-[17.5rem] space-y-[3px]">
        {heard.map(({ n, i }) => (
          <li key={i} className="grid h-7 grid-cols-[5rem_1fr] items-center gap-3">
            <span className={i === genre ? "font-semibold" : ""}>{NAMES[i]}</span>
            <span className="flex h-full items-center gap-2">
              <span className={`h-full min-w-[2px] transition-[width] duration-300 ${i === genre ? "bg-out" : "bg-ink"}`} style={{ width: `calc((100% - 2.5rem) * ${n / 200})` }} aria-hidden="true" />
              {n}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
