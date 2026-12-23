"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Choice } from "@/components/figures/controls"

const SONGS = 20
const CLIPS = 10

// a fifth of the clips, drawn once with a fixed seed
const DRAWN = (() => {
  const order = Array.from({ length: SONGS * CLIPS }, (_, i) => i)
  let s = 7
  for (let i = order.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648
    const j = s % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return new Set(order.slice(0, (SONGS * CLIPS) / 5))
})()

const MODES = {
  song: { test: (i: number) => i % SONGS >= 16, accuracy: "84.4 percent" },
  clip: { test: (i: number) => DRAWN.has(i), accuracy: "90.4 percent, with a network a tenth of the size" },
}

/** Twenty songs of ten clips: which clips are held out, with the two ways to split. */
export function Split() {
  const [mode, setMode] = useState<keyof typeof MODES>("clip")
  const { test, accuracy } = MODES[mode]
  const both = Array.from({ length: SONGS }, (_, song) => Array.from({ length: CLIPS }, (_, c) => test(c * SONGS + song))).filter((r) => r.includes(true) && r.includes(false)).length
  return (
    <div>
      <Choice
        label="How the clips are split"
        value={mode}
        onChange={setMode}
        options={[
          ["song", "Split by song"],
          ["clip", "Split by clip"],
        ]}
      />
      <div className="mt-5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[2px] sm:gap-[3px]" role="img" aria-label="20 songs, one per column, cut in ten clips each. Split by song, four whole columns are held out. Split by clip, almost every song has clips on both sides.">
        {Array.from({ length: SONGS * CLIPS }, (_, i) => (
          <span key={i} className={`aspect-square transition-colors duration-300 sm:aspect-[3/2] ${test(i) ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
      <p className="narrow mt-3 min-h-[4.35em] text-note sm:min-h-0" aria-live="polite">
        <span className="font-semibold">{both}</span> of these 20 songs are in both training and test. Accuracy measured this way: <span className="font-semibold">{accuracy}</span>.
      </p>
      <p className="narrow mt-1 text-note text-mute">A drawing with 20 songs: one column is a song, one square a clip, and <By day="black" night="white" /> is kept for the test. Both accuracies are the best reached during training on the clips kept out, without augmentation.</p>
    </div>
  )
}
