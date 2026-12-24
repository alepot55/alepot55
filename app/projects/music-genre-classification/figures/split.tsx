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

/** Twenty songs of ten clips, a strip for each song: which clips are held out, with the two ways to split. */
export function Split() {
  const [mode, setMode] = useState<keyof typeof MODES>("clip")
  const { test, accuracy } = MODES[mode]
  const songs = Array.from({ length: SONGS }, (_, song) => Array.from({ length: CLIPS }, (_, clip) => test(clip * SONGS + song)))
  const both = (song: boolean[]) => song.includes(true) && song.includes(false)
  const heard = songs.filter(both).length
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
      <div className="mt-5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[6px] sm:gap-[10px]" role="img" aria-label="20 songs, a strip for each, cut in ten clips. Split by song, four whole songs are kept for the test. Split by clip, almost every song has clips on both sides.">
        {songs.map((song, i) => (
          <span key={i} className="flex flex-col gap-px">
            {song.map((kept, clip) => (
              <span key={clip} className={`h-4 sm:h-6 ${kept ? "bg-ink" : "bg-line"}`} />
            ))}
            {/* under the songs that the network has heard before the test */}
            <span className={`mt-1.5 h-1.5 ${both(song) ? "bg-ink" : ""}`} />
          </span>
        ))}
      </div>
      <p className="narrow mt-2 text-note" aria-live="polite" aria-atomic="true">
        <span className="block font-semibold">{heard ? `The ${heard} marked songs are on both sides.` : "No song is on both sides."}</span>
        <span className="block min-h-[2.9em] sm:min-h-0">Accuracy measured this way: {accuracy}.</span>
      </p>
      <p className="narrow mt-1 text-note text-mute">A drawing with 20 songs: one strip is a song, one block a clip, and <By day="black" night="white" /> is kept for the test. Both accuracies are the best reached during training on the clips kept out, without augmentation.</p>
    </div>
  )
}
