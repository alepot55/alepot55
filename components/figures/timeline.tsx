"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import upstream from "@/data/figures/upstream.json"

const DAY = 86_400_000
const START = Date.parse("2026-06-28")
const END = Date.parse("2026-12-22")
const pct = (t: number) => ((t - START) / (END - START)) * 100
const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({
  label,
  at: pct(Date.UTC(2026, 6 + i, 1)),
}))

const ORDER = ["LLVM", "Triton", "PyTorch", "sparsify", "FlagGems"]
const groups = ORDER.map((repo) => ({ repo, prs: upstream.filter((p) => p.repo === repo) }))
const rows = groups.flatMap((g) => g.prs)

type Pull = (typeof upstream)[number]

const days = (p: Pull) => Math.max(0, Math.round(((p.to ? Date.parse(p.to) : END) - Date.parse(p.from)) / DAY))
const span = (n: number) => (n === 0 ? "the same day" : n === 1 ? "1 day" : `${n} days`)
const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })

function outcome(p: Pull) {
  if (p.state === "landed") return days(p) === 0 ? "Landed the same day" : `Landed ${date(p.to!)}, after ${span(days(p))}`
  if (p.state === "closed") return days(p) === 0 ? "Closed the same day" : `Closed ${date(p.to!)}, after ${span(days(p))}`
  return `Open since ${date(p.from)}`
}

/** Every pull request to a compiler since June 2026, one line each, from the day it opened. */
export function Timeline() {
  const [at, setAt] = useState<Pull>(() => upstream.find((p) => p.n === 198601)!)
  const touch = useRef(false)
  const chart = useRef<HTMLDivElement>(null)
  const count = (s: string) => upstream.filter((p) => p.state === s).length

  // one stop for the Tab key, then the arrows go up and down the lines
  const walk = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    const next = step && rows[rows.indexOf(at) + step]
    if (!next) return
    e.preventDefault()
    setAt(next)
    chart.current?.querySelector<HTMLElement>(`[data-n="${next.n}"]`)?.focus({ preventScroll: false })
  }

  return (
    <div>
      <ul role="list" className="narrow mb-5 flex flex-wrap gap-x-7 gap-y-1 text-note">
        <li className="flex items-center gap-2 text-out">
          <span className="h-[5px] w-6 bg-out" aria-hidden="true" />
          {count("landed")} landed
        </li>
        <li className="flex items-center gap-2">
          <span className="h-px w-6 bg-ink" aria-hidden="true" />
          {count("open")} open
        </li>
        <li className="flex items-center gap-2 text-mute">
          <span className="h-[5px] w-6 border-y border-mute" aria-hidden="true" />
          {count("closed")} closed without landing
        </li>
      </ul>

      <div
        ref={chart}
        onKeyDown={walk}
        className="relative select-none sm:pl-24"
        role="group"
        aria-label={`${upstream.length} pull requests to LLVM, Triton, PyTorch, sparsify and FlagGems from June to December 2026. ${count("landed")} landed, ${count("open")} are open, ${count("closed")} were closed.`}
      >
        <div className="relative">
          <div className="narrow relative h-6 text-data text-mute" aria-hidden="true">
            {MONTHS.map((m) => (
              <span key={m.label} className="absolute top-0" style={{ left: `${m.at}%` }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 top-6" aria-hidden="true">
            {MONTHS.map((m) => (
              <span key={m.label} className="absolute inset-y-0 w-px bg-field" style={{ left: `${m.at}%` }} />
            ))}
          </div>

          <div className="relative space-y-4 pt-1">
            {groups.map((g) => (
              <div key={g.repo} className="relative">
                <span className="narrow text-data font-semibold sm:absolute sm:-left-24 sm:-top-[0.2rem]">{g.repo}</span>
                {g.prs.map((p) => {
                  const left = pct(Date.parse(p.from))
                  const right = pct(p.to ? Date.parse(p.to) : END)
                  const on = p.n === at.n
                  return (
                    <a
                      key={p.n}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={on ? 0 : -1}
                      data-n={p.n}
                      aria-label={`${p.repo} ${p.n}: ${p.title}. ${outcome(p)}`}
                      className={`relative block h-[9px] ${on ? "bg-field" : ""}`}
                      onPointerEnter={() => setAt(p)}
                      onPointerDown={(e) => {
                        touch.current = e.pointerType !== "mouse"
                      }}
                      onClick={(e) => {
                        // a finger covers three lines: the first tap reads, the link below opens
                        if (touch.current) {
                          e.preventDefault()
                          setAt(p)
                        }
                      }}
                    >
                      <span
                        className={`absolute top-1/2 -translate-y-1/2 ${
                          p.state === "landed"
                            ? "h-[5px] min-w-[5px] bg-out"
                            : p.state === "open"
                              ? "h-px bg-ink"
                              : "h-[5px] min-w-[5px] border-y border-mute"
                        }`}
                        style={{ left: `${left}%`, width: `${right - left}%` }}
                      />
                    </a>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 min-h-[4.5rem] text-note sm:min-h-[3rem] sm:pl-24">
        <a href={at.url} target="_blank" rel="noopener noreferrer" className="link">
          {at.repo} {at.n}
        </a>
        <span className="ml-3">{at.title}</span>
        <span className={`narrow block ${at.state === "landed" ? "text-out" : "text-mute"}`}>{outcome(at)}</span>
      </p>
    </div>
  )
}
