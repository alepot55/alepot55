"use client"

import { useState } from "react"

const PROMPT = 4
const MOST = 8

/** A small cache to try: four blocks of prompt that every branch points at, and one block of its own. */
export function Refcount() {
  const [n, setN] = useState(3)
  const used = n ? PROMPT + n : 0
  const block = "flex h-12 items-center justify-center transition-colors duration-200 sm:h-14"
  return (
    <div className="narrow text-note">
      <div aria-hidden="true">
        <p className="text-mute">Blocks in memory, with their count</p>
        <div className="mt-2 grid grid-cols-6 gap-[3px] sm:grid-cols-12">
          {Array.from({ length: PROMPT }, (_, i) => (
            <span key={i} className={`${block} ${n ? "bg-ink text-lead text-paper" : "bg-field text-mute"}`}>
              {n || "free"}
            </span>
          ))}
          {Array.from({ length: MOST }, (_, i) => (
            <span key={i} className={`${block} ${i < n ? "bg-[#a3a3a3] text-lead" : "bg-field text-mute"}`}>
              {i < n ? 1 : "free"}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 flex gap-6">
        <button type="button" className="link h-11 disabled:text-mute disabled:no-underline" disabled={n === MOST} onClick={() => setN(n + 1)}>
          Fork a branch
        </button>
        <button type="button" className="link h-11 disabled:text-mute disabled:no-underline" disabled={n === 0} onClick={() => setN(n - 1)}>
          Drop a branch
        </button>
      </div>
      <p className="mt-1 min-h-[2.9em]" aria-live="polite">
        {n === 0
          ? "No branch is left, so every count is 0 and all the blocks are free again."
          : `${n} ${n === 1 ? "branch" : "branches"}, ${used} blocks in memory. With a copy each they would be ${n * (PROMPT + 1)}.`}
      </p>
      <p className="text-mute">Black is the prompt, which every branch points at. Grey is what one branch wrote alone. A small example, with a prompt of four blocks.</p>
    </div>
  )
}
