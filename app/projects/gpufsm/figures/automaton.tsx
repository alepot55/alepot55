"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Press } from "@/components/figures/controls"

const WORDS = ["cat", "cart", "art"]
const MAX = 24
const TRY = ["the cat", "art cart", "cartcat"]

/** after each character, which letters of the word have just been matched in a row */
function run(word: string, text: string): boolean[][] {
  const rows = Array.from(word, () => [] as boolean[])
  for (let t = 0; t < text.length; t++)
    for (let i = 0; i < word.length; i++) rows[i][t] = text[t] === word[i] && (i === 0 || (t > 0 && rows[i - 1][t - 1]))
  return rows
}

/** A nondeterministic automaton that looks for three words at once, running on what the reader types. */
export function Automaton() {
  const [input, setInput] = useState("the cat in the art cart")
  const text = input.toLowerCase()
  const traces = WORDS.map((word) => ({ word, rows: run(word, text) }))
  const found = traces.flatMap(({ word, rows }) => rows[word.length - 1].flatMap((on, t) => (on ? [{ word, t }] : []))).sort((a, b) => a.t - b.t)
  const columns = { gridTemplateColumns: `1.25rem repeat(${MAX}, minmax(0, 1fr))` }

  return (
    <div>
      <label className="block scroll-mt-20 text-note">
        <span className="narrow text-mute print:hidden">Type a text</span>
        <input
          type="text"
          value={input}
          maxLength={MAX}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="done"
          onChange={(e) => setInput(e.target.value)}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className="mt-1 block h-12 w-full rounded-none border border-ink bg-paper px-3 font-mono text-body"
        />
      </label>
      <div className="mt-2 flex gap-2">
        {TRY.map((t) => (
          <Press key={t} onClick={() => setInput(t)} className="flex-1 whitespace-nowrap font-mono max-sm:px-1 sm:flex-none">
            {t}
          </Press>
        ))}
      </div>
      <p className="narrow mt-3 min-h-[2.9em] text-note sm:min-h-0 sm:truncate" aria-live="polite" aria-atomic="true">
        {found.length ? `Found ${found.map((f) => `${f.word} at ${f.t - f.word.length + 2}`).join(", ")}.` : "None of the three words so far."}
      </p>
      <div className="mt-3 space-y-3" aria-hidden="true">
        <div className="grid gap-[2px]" style={columns}>
          <span />
          {Array.from({ length: MAX }, (_, t) => (
            <span key={t} className="text-center font-mono text-[0.75rem] leading-5 sm:text-note">
              {text[t] ?? "\u00a0"}
            </span>
          ))}
        </div>
        {traces.map(({ word, rows }) => (
          <div key={word} className="grid gap-[2px]" style={columns}>
            {rows.map((row, i) => (
              <div key={i} className="contents">
                <span className="self-center font-mono text-[0.75rem] leading-none sm:text-note">{word[i]}</span>
                {Array.from({ length: MAX }, (_, t) => (
                  <span
                    key={t}
                    className={`aspect-square transition-colors sm:aspect-[4/3] ${
                      row[t] ? (i === word.length - 1 ? "bg-out" : "bg-ink") : t < text.length ? "bg-field" : "bg-field opacity-50"
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="narrow mt-4 text-note text-mute">
        It looks for cat, cart and art at once. One row is one state, one column one character. <By day="Black" night="White" /> is an active state, green a word found.
      </p>
    </div>
  )
}
