"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { BUTTON, Press, change, follow } from "@/components/figures/controls"
import { FILE, STEPS, Shades } from "./province"
import type { Look, Question, Spot, TOOLS } from "./questions"

/** the clock of what is played: a step of the assistant, in milliseconds */
const PACE = 1000
const WRITE = 2
const MIDDLE: Spot = [73.5, 64.5]

/** what is written waits for a yes, and can be taken back */
const SAID = {
  asked: "",
  yes: "Written. The folder is on the map.",
  no: "Cancelled. Nothing was written.",
  undone: "Undone. The folder is gone.",
}
type Written = keyof typeof SAID

/** A few questions, and what the assistant does with each: a row for each kind of tool, and the map that answers. */
export function Ask({ tools, questions, towns }: { tools: typeof TOOLS; questions: Question[]; towns: Record<string, Spot> }) {
  // it opens on an answer: at rest the whole province would be the map at the top of the page again
  const [asked, setAsked] = useState(questions[0])
  /** the steps taken */
  const [n, setN] = useState(asked.steps.length)
  // what is on the screen stays until a tool changes it, and what is written until it is undone
  const [look, setLook] = useState<Look>(() => asked.steps[n - 1].look!)
  const [written, setWritten] = useState<Written>("asked")
  const figure = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const next = asked.steps[n]

  useEffect(() => {
    if (!next) return
    const wait = setTimeout(
      () =>
        follow(figure.current, () => {
          setN(n + 1)
          if (next.look) setLook(next.look)
        }),
      n ? PACE : PACE / 2,
    )
    return () => clearTimeout(wait)
  }, [next, n])

  const writes = asked.folder && !next
  const waits = writes && written === "asked"
  const answer = (writes && SAID[written]) || asked.answer

  /** the button that was pressed may go, and whoever pressed it with a key goes on from the one that stays */
  const answered = (how: Written) => () => {
    setWritten(how)
    back.current?.querySelector("button")?.focus({ preventScroll: true })
  }

  return (
    <div ref={figure} className="ask">
      <Ground look={look} towns={towns} folder={written === "yes" ? asked.folder : undefined} />
      <div className="ask-side">
        <ol role="list" className="narrow grid gap-y-2 text-note leading-[1.3]">
          {tools.map((tool, row) => {
            const taken = asked.steps.slice(0, n).filter((s) => s.tool === row)
            const undone = row === WRITE && (written === "no" || written === "undone")
            const uses = undone ? 0 : taken.reduce((sum, s) => sum + s.uses, 0)
            /** what it did, or what it is there for */
            const did = undone ? undefined : taken[taken.length - 1]?.text
            return (
              <li key={tool.does} className="ask-row">
                <div>
                  <p className="font-semibold">
                    {tool.n} {tool.does}
                  </p>
                  <p className="mt-1 flex gap-[2px]" aria-hidden="true">
                    {Array.from({ length: tool.n }, (_, i) => (
                      <span
                        key={i}
                        className={`size-2 transition-colors duration-turn ${
                          i < uses ? (waits && row === WRITE ? "border border-ink" : "bg-ink") : "bg-line"
                        }`}
                      />
                    ))}
                  </p>
                </div>
                <p key={did} className={did ? "ask-new" : "text-mute"}>
                  {!did && <span className="sr-only">Not used: </span>}
                  {did ?? tool.what}
                </p>
              </li>
            )
          })}
        </ol>
        <div className="ask-says narrow text-note leading-[1.35]">
          <p aria-live="polite" aria-atomic="true">{next ? "" : answer}</p>
          {writes && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {waits && <Press onClick={answered("yes")}>Confirm</Press>}
              <div ref={back} className="col-start-2 grid">
                <Press onClick={answered(waits ? "no" : written === "yes" ? "undone" : "asked")}>{waits ? "Cancel" : written === "yes" ? "Undo" : "Ask again"}</Press>
              </div>
            </div>
          )}
        </div>
        <div role="group" aria-label="Questions for the assistant" className="control grid grid-cols-2 gap-2 text-note">
          {questions.map((q) => (
            <button
              key={q.ask}
              type="button"
              aria-pressed={q === asked}
              onClick={(e) =>
                change(e, () => {
                  setAsked(q)
                  setN(0)
                  if (written !== "yes") setWritten("asked")
                })
              }
              className={`min-h-12 border border-ink px-3 py-1.5 text-left ${q === asked ? "narrow bg-ink leading-tight text-paper" : BUTTON}`}
            >
              {q.ask}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** The public map, in cells: `--u` in the stylesheet is the side of one before the map grows. The names go along with it and stay as large as they are. */
function Ground({ look: { middle, zoom, best, ring, edge }, towns, folder }: { look: Look; towns: Record<string, Spot>; folder?: string }) {
  const [x, y] = MIDDLE.map((half, i) => half - zoom * middle[i])
  /** a name near the edge would be cut by it */
  const far = ([a, b]: Spot) => Math.hypot(a - middle[0], b - middle[1]) > MIDDLE[1] / zoom
  const at = ([a, b]: Spot) => ({ "--x": x + zoom * a, "--y": y + zoom * b }) as CSSProperties
  return (
    <div className="ask-map narrow text-data">
      <div className="ask-frame">
        <div className="ask-land">
          <svg viewBox="0 0 147 129" className="block size-full overflow-visible" shapeRendering="crispEdges" role="img" aria-label="Map of the province of Viterbo in cells of 600 metres. Green is the land where a plant may go.">
            <g className="ask-moves" style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}>
              <use href={`${FILE}#base`} className="fill-field" />
              {STEPS.map((tone, i) => (
                <use key={tone} href={`${FILE}#kept${i + 1}`} className={`${tone} transition-opacity duration-turn ${best && i < 3 ? "opacity-0" : ""}`} />
              ))}
              {edge && <path key={edge} d={edge} className="ask-new stroke-ink" strokeWidth="2" strokeLinecap="square" vectorEffect="non-scaling-stroke" />}
              {ring && <circle key={String(ring.at)} cx={ring.at[0]} cy={ring.at[1]} r={ring.radius} fill="none" className="ask-new stroke-ink" strokeWidth="1.5" vectorEffect="non-scaling-stroke" shapeRendering="auto" />}
            </g>
          </svg>
          {Object.entries(towns).map(([name, spot]) => (
            <span key={name} className={`ask-place ask-moves ${zoom > 1 && far(spot) ? "opacity-0" : ""}`} data-low={name === "Viterbo" || undefined} style={at(spot)}>
              {name}
            </span>
          ))}
        </div>
        {folder && <p className="absolute right-0 top-0 bg-ink px-3 py-1.5 text-note text-paper">{folder}</p>}
      </div>
      <p className="ask-key text-mute">
        <span className="flex items-center gap-1.5">
          <Shades />
          more usable land
        </span>
        <span className="ask-scale text-ink" style={{ "--x": zoom } as CSSProperties}>
          10 km
        </span>
      </p>
    </div>
  )
}
