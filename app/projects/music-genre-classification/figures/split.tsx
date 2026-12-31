"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Choice } from "@/components/figures/controls"
import data from "@/data/figures/artists.json"

const CLIPS = 10
/** how many songs each artist of the drawing has: 20 in all */
const ARTISTS = [2, 3, 1, 4, 2, 3, 1, 4]
const FIRST = ARTISTS.map((_, i) => ARTISTS.slice(0, i).reduce((a, b) => a + b, 0))
const SONGS = 20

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

/** which clips are kept for the test, a fifth of them each time */
const MODES = {
  clip: (song: number, clip: number) => DRAWN.has(clip * SONGS + song),
  song: (song: number) => [1, 4, 8, 18].includes(song),
  artist: (song: number) => song >= FIRST[ARTISTS.length - 1],
}

const both = (kept: boolean[]) => kept.includes(true) && kept.includes(false)

/** Twenty songs of ten clips, a strip for each song and a line for each artist: which clips are held out, with the three ways to split. */
export function Split() {
  const [mode, setMode] = useState<keyof typeof MODES>("clip")
  const songs = Array.from({ length: SONGS }, (_, song) => Array.from({ length: CLIPS }, (_, clip) => MODES[mode](song, clip)))
  const artists = ARTISTS.map((n, i) => both(songs.slice(FIRST[i], FIRST[i] + n).flat()))
  const heard = { songs: songs.filter(both).length, artists: artists.filter(Boolean).length }
  return (
    <div>
      <Choice
        label="What is kept apart"
        value={mode}
        onChange={setMode}
        options={[
          ["clip", "Split by clip"],
          ["song", "By song"],
          ["artist", "By artist"],
        ]}
      />
      <div
        className="mt-5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-x-[6px] sm:gap-x-[10px]"
        role="img"
        aria-label="20 songs by 8 artists, a strip for each song, cut in ten clips. Split by clip, almost every song has clips on both sides. By song, four whole songs are kept for the test, and their artists have other songs in the training. By artist, all the songs of one artist are kept for the test."
      >
        {songs.map((song, i) => (
          <span key={i} className="flex flex-col gap-px">
            {song.map((kept, clip) => (
              <span key={clip} className={`h-4 sm:h-6 ${kept ? "bg-ink" : "bg-line"}`} />
            ))}
          </span>
        ))}
        {ARTISTS.map((n, i) => (
          <span key={i} className={`mt-2 h-1.5 ${artists[i] ? "bg-ink" : "bg-line"}`} style={{ gridColumn: `span ${n}` }} />
        ))}
      </div>
      <p className="narrow mt-2 text-note" aria-live="polite" aria-atomic="true">
        <span className="block font-semibold">
          {heard.songs ? `${heard.songs} songs of 20 are on both sides.` : heard.artists ? `No song is on both sides, but ${heard.artists} artists are.` : "No song and no artist is on both sides."}
        </span>
        <span className="block">Right on {data[mode].toFixed(1)} percent.</span>
      </p>
      <p className="narrow mt-1 text-note text-mute">
        A drawing with 20 songs: a strip is a song, a block a clip, and <By day="black" night="white" /> is kept for the test. The line under the songs is their artist, <By day="black" night="white" /> if on both sides. The
        percentages are of the real network, on 929 songs.
      </p>
    </div>
  )
}
