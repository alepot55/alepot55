"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { Choice, Press } from "@/components/figures/controls"
import upstream from "@/data/figures/upstream.json"
import { day } from "@/lib/site"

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

// a phone shows one of these at a time
const CUTS = [["LLVM"], ["Triton"], ["PyTorch"], ["sparsify", "FlagGems"]]
const cutOf = (repo: string) => CUTS.findIndex((c) => c.includes(repo))
const inCut = (i: number) => rows.filter((p) => cutOf(p.repo) === i)

type Pull = (typeof upstream)[number]

const days = (p: Pull) => Math.round(((p.to ? Date.parse(p.to) : END) - Date.parse(p.from)) / DAY)
const span = (n: number) => (n === 1 ? "1 day" : `${n} days`)

function outcome(p: Pull) {
  if (p.state === "landed") return days(p) === 0 ? "Landed the same day" : `Landed ${day(p.to!, true)}, after ${span(days(p))}`
  if (p.state === "closed") return days(p) === 0 ? "Closed the same day" : `Closed ${day(p.to!, true)}, after ${span(days(p))}`
  return `Open since ${day(p.from, true)}`
}

/** Every pull request in upstream.json, one line each, from the day it opened. */
export function Timeline() {
  const [at, setAt] = useState<Pull>(() => upstream.find((p) => p.n === 10766)!)
  const touch = useRef(false)
  const chart = useRef<HTMLDivElement>(null)
  const count = (s: string) => upstream.filter((p) => p.state === s).length

  const cut = cutOf(at.repo)
  const step = (by: number) => setAt(rows[rows.indexOf(at) + by])

  // one stop for the Tab key, then the arrows go up and down the lines
  const walk = (e: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    const next = by && rows[rows.indexOf(at) + by]
    if (!next) return
    e.preventDefault()
    setAt(next)
    chart.current?.querySelector<HTMLElement>(`[data-n="${next.n}"]`)?.focus()
  }

  // which one it is, and how it ended
  const name = (
    <>
      <a href={at.url} target="_blank" rel="noopener noreferrer" className="link">
        {at.repo} {at.n}
      </a>
      <span className="ml-3">{at.title}</span>
    </>
  )
  const end = `narrow ${at.state === "landed" ? "text-out" : "text-mute"}`

  return (
    <div>
      <ul role="list" className="narrow mb-5 flex flex-wrap gap-x-7 gap-y-1 text-note">
        <li className="flex items-center gap-2 text-out">
          <span className="h-[7px] w-6 bg-out" aria-hidden="true" />
          {count("landed")} landed
        </li>
        <li className="flex items-center gap-2 text-mute">
          <span className="h-[7px] w-6 bg-line" aria-hidden="true" />
          {count("open")} open
        </li>
        <li className="flex items-center gap-2 text-mute">
          <span className="h-[7px] w-6 border border-rest" aria-hidden="true" />
          {count("closed")} closed without landing
        </li>
      </ul>

      <div className="reader mb-5 md:hidden">
        <Choice
          label="The project"
          value={String(cut)}
          onChange={(v) => setAt(inCut(Number(v)).find((p) => p.state === "landed") ?? inCut(Number(v))[0])}
          options={CUTS.map((c, i) => [String(i), `${c.length > 1 ? "Others" : c[0]} ${inCut(i).length}`] as const)}
        />
        {/* above the lines: under them it would be off the screen when a finger is on one */}
        <div className="mt-3 text-note">
          <p className={end}>{outcome(at)}</p>
          <p className="line-clamp-2 h-[2.9em]">{name}</p>
        </div>
        {/* the thumb stays where it is while the lines go by under it */}
        <div className="mt-3 flex gap-2">
          <Press disabled={at === rows[0]} onClick={() => step(-1)} className="flex-1">
            Patch before
          </Press>
          <Press disabled={at === rows[rows.length - 1]} onClick={() => step(1)} className="flex-1">
            Patch after
          </Press>
        </div>
      </div>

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
              <div
                key={g.repo}
                className="relative"
                data-off={cutOf(g.repo) === cut ? undefined : ""}
                style={{ "--rows": inCut(cutOf(g.repo)).length } as CSSProperties}
              >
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
                      className={`line relative block md:h-[clamp(6px,calc((var(--room,100svh-12rem)-12rem)/61),9px)] ${on ? "bg-field" : ""}`}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setAt(p)}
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
                        className={`absolute inset-y-px max-md:inset-y-[12%] ${
                          p.state === "landed"
                            ? "min-w-[8px] bg-out"
                            : p.state === "open"
                              ? on
                                ? "bg-rest"
                                : "bg-line"
                              : "min-w-[6px] border border-rest"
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

      <div className="control reader mt-5 min-h-[3rem] text-note max-md:hidden sm:pl-24">
        <p>{name}</p>
        <p className={end}>{outcome(at)}</p>
      </div>
    </div>
  )
}
