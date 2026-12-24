"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Choice, Press } from "@/components/figures/controls"
import { Board } from "@/components/play/board"
import data from "@/data/figures/chess.json"
import { Position, think, type Answer, type Limits } from "@/lib/chess/engine"
import { calm, dissolve } from "@/lib/fade"
import { commas } from "@/lib/site"

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
const POSITIONS = data.positions
const COUNT = ["none", "one", "two", "three"]

/** What the page shows. All of it but `answer` is in the address, so a reload or a link brings it back. */
interface State {
  /** a position of chess.json, or "game" */
  id: string
  moves: string[]
  /** the reader has Black. Only in a whole game */
  black: boolean
  hard: boolean
  /** the moves of the real game are being played, and nobody is asked */
  answer: boolean
}

const fresh = (id: string, rest: Partial<State> = {}): State => ({ id, moves: [], black: false, hard: false, answer: false, ...rest })
const startOf = (id: string) => POSITIONS.find((p) => p.id === id)?.fen ?? START

/** #paris/b3b8/d7b8 or #game/black/hard/e2e4. Whatever is not a legal move ends the list. */
function read(hash: string): State | null {
  const [id, ...rest] = hash.replace(/^#/, "").split("/")
  if (id !== "game" && !POSITIONS.some((p) => p.id === id)) return null
  const state = fresh(id)
  const p = new Position(startOf(id))
  for (const word of rest) {
    if (id === "game" && word === "black") state.black = true
    else if (id === "game" && word === "hard") state.hard = true
    else if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(word) && p.play(word)) state.moves.push(word)
    else break
  }
  return state
}
const write = (s: State) => `#${[s.id, s.black && "black", s.hard && "hard", ...(s.answer ? [] : s.moves)].filter(Boolean).join("/")}`

const PIECES: Record<string, string> = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight" }

/** Nxb8 as "knight takes on b8", for who has never read a score */
function words(san: string): string {
  if (san.startsWith("O-O-O")) return "castles on the queen's side"
  if (san.startsWith("O-O")) return "castles"
  const to = san.match(/[a-h][1-8](?=[^a-h1-8]*$)/)?.[0]
  const turns = san.match(/=([QRBN])/)?.[1]
  return `${PIECES[san[0]] ?? "pawn"} ${san.includes("x") ? "takes on" : "to"} ${to}${turns ? `, now a ${PIECES[turns]}` : ""}`
}

/** a move that nobody made with a hand. The package takes the piece there, or with less motion the board fades to it */
const move = (play: () => void) => (calm() ? dissolve(document.querySelector(".play-board"), play) : play())

/** the engine on its thread, or on this one where a browser refuses a worker */
function useEngine() {
  const worker = useRef<Worker | null>(null)
  const asked = useRef(0)
  const waiting = useRef<{ id: number; done: (a: Answer) => void; here: () => Answer } | null>(null)
  useEffect(() => {
    try {
      const w = new Worker(new URL("./worker.ts", import.meta.url))
      w.onmessage = (e: MessageEvent<{ id: number; answer: Answer }>) => {
        if (waiting.current?.id !== e.data.id) return
        waiting.current.done(e.data.answer)
        waiting.current = null
      }
      // the thread did not load, or stopped. What it was asked is answered here, and so is the rest of the game
      w.onerror = () => {
        worker.current = null
        const left = waiting.current
        waiting.current = null
        left?.done(left.here())
      }
      worker.current = w
    } catch {
      /* ask() thinks here */
    }
    return () => worker.current?.terminate()
  }, [])
  return useCallback((fen: string, moves: string[], limits: Limits, done: (a: Answer) => void) => {
    const id = ++asked.current
    const here = () => think(fen, moves, limits)
    if (worker.current) {
      waiting.current = { id, done, here }
      worker.current.postMessage({ id, fen, moves, limits })
    } else done(here())
    return () => {
      if (waiting.current?.id === id) waiting.current = null
    }
  }, [])
}

export function Game() {
  const [state, setState] = useState<State>(() => fresh(POSITIONS[0].id))
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState<Answer | null>(null)
  const ask = useEngine()
  const score = useRef<HTMLOListElement>(null)

  // the address says which position, and how far it went
  useEffect(() => {
    const load = () => {
      const s = read(location.hash)
      if (s) setState(s)
      setLast(null)
      setOpen(true)
    }
    load()
    window.addEventListener("hashchange", load)
    return () => window.removeEventListener("hashchange", load)
  }, [])
  useEffect(() => {
    // the state object of the router goes back as it was, so this is no navigation
    if (open) window.history.replaceState(window.history.state, "", write(state))
  }, [open, state])

  const puzzle = POSITIONS.find((p) => p.id === state.id)
  const start = startOf(state.id)
  const game = useMemo(() => {
    const p = new Position(start)
    const sans = state.moves.map((m) => {
      const san = p.san(m)
      p.play(m)
      return san
    })
    return { sans, white: p.side === 0, over: p.over(), check: p.check() }
  }, [start, state.moves])
  const mine = game.white !== state.black
  const { over } = game

  // the other side answers. It waits for the piece of the reader to land, and for the eye to follow
  useEffect(() => {
    if (!open || over || mine || state.answer) return
    const began = performance.now()
    let timer = 0
    // against a position it defends as well as it can
    const limits = puzzle || state.hard ? { ms: 250 } : { ms: 250, depth: 2, loose: 40 }
    const drop = ask(start, state.moves, limits, (a) => {
      timer = window.setTimeout(() => {
        move(() => {
          setLast(a)
          if (a.move) setState((s) => (s.moves === state.moves ? { ...s, moves: [...s.moves, a.move!] } : s))
        })
      }, Math.max(0, 420 - (performance.now() - began)))
    })
    return () => {
      drop()
      window.clearTimeout(timer)
    }
  }, [open, over, mine, state, start, puzzle, ask])

  // the answer, one move at a time
  useEffect(() => {
    const end = puzzle?.end.split(" ") ?? []
    if (!state.answer || state.moves.length >= end.length) return
    const timer = window.setTimeout(() => move(() => setState((s) => ({ ...s, moves: end.slice(0, s.moves.length + 1) }))), state.moves.length ? 1100 : 700)
    return () => window.clearTimeout(timer)
  }, [state, puzzle])

  useEffect(() => {
    score.current?.scrollTo({ top: score.current.scrollHeight })
  }, [game.sans])

  // moves left to mate in time, and whether it is still there: the engine looks to the end, which is near
  const left = puzzle ? puzzle.mate - Math.floor(state.moves.length / 2) : 0
  const onTime = useMemo(() => {
    if (!puzzle || left < 1 || state.moves.length % 2 || over) return false
    if (!state.moves.length) return true
    const m = think(start, state.moves, { depth: 2 * left - 1, ms: 2000 }).mate
    return m !== null && m > 0 && m <= left
  }, [puzzle, left, start, state.moves, over])
  const [solved, setSolved] = useState<string[]>([])
  const won = over === "checkmate" && !mine
  const inTime = !!puzzle && won && !state.answer && state.moves.length === 2 * puzzle.mate - 1
  useEffect(() => {
    if (inTime) setSolved((s) => (s.includes(state.id) ? s : [...s, state.id]))
  }, [inTime, state.id])

  const me = state.black ? "Black" : "White"
  const it = state.black ? "White" : "Black"
  const surname = puzzle?.white.split(" ").pop()
  const reply = game.sans[game.sans.length - 1]

  function line(): string {
    if (state.answer) {
      if (over) return `Checkmate. ${surname} ended it like this.`
      return reply ? `${game.white ? "Black" : "White"}: ${words(reply)}.` : `This is what ${surname} played.`
    }
    if (over === "checkmate") {
      if (!won) return `Checkmate, ${it} wins.`
      if (puzzle && state.moves.join(" ") === puzzle.end) return `Checkmate, with the moves ${surname} played.`
      return inTime ? `Checkmate in ${COUNT[puzzle!.mate]}.` : "Checkmate, you win."
    }
    if (over === "stalemate") return `Stalemate, a draw: ${game.white ? "White" : "Black"} has no move and is not in check.`
    if (over === "bare") return "A draw: nobody has enough pieces left to mate."
    if (over === "fifty") return "A draw: fifty moves with no capture and no pawn move."
    if (over === "repetition") return "A draw: the same position for the third time."
    if (!mine) return `${it} is thinking.`
    if (!reply) return "Pick a piece to see where it can go."
    const said = `${it}: ${words(reply)}.`
    if (puzzle && onTime) return `${said} Right so far, now mate in ${COUNT[left]}.`
    if (puzzle && state.moves.length === 2) return `${said} The mate in ${COUNT[puzzle.mate]} is gone. Take it back, or play on.`
    return `${said} ${game.check ? "You are in check." : "Your move."}`
  }

  const takeBack = () =>
    setState((s) => {
      // back to the last position in which the reader was to move
      const n = s.moves.length - 1
      return { ...s, moves: s.moves.slice(0, n - ((n % 2 === 1) !== s.black ? 1 : 0)) }
    })
  const go = (id: string) => {
    setLast(null)
    setState(fresh(id))
  }
  const mySide = state.black ? 1 : 0
  const canTakeBack = !state.answer && state.moves.length > mySide
  const ids = [...POSITIONS.map((p) => p.id), "game"]
  const next = puzzle && (solved.includes(state.id) || (state.answer && over)) ? ids[ids.indexOf(state.id) + 1] : null
  const offset = puzzle ? Number(puzzle.fen.split(" ")[5]) : 1

  return (
    <article className="play grid-12 pt-2 lg:pt-8">
      <header className="lg:col-span-4">
        <h1 className="text-balance font-semibold [font-stretch:82%] max-lg:text-work max-[374px]:text-lead lg:text-[min(3.75rem,4.4vw)] lg:leading-[0.98] lg:tracking-[-0.025em]">{puzzle ? `White to move, mate in ${COUNT[puzzle.mate]}` : `A full game, you have ${me}`}</h1>
        <p className="mt-1.5 text-note text-mute lg:mt-3">
          {puzzle ? `${puzzle.white} had White, in ${puzzle.place} in ${puzzle.year}.` : "The engine thinks for 0.25 seconds at most."}
        </p>
      </header>

      <div className="play-board max-lg:mt-3 max-sm:-mx-side lg:col-span-8 lg:col-start-5 lg:row-span-3 lg:row-start-1">
        <Board
          start={start}
          moves={state.moves}
          black={state.black}
          locked={!open || !mine || !!over || state.answer}
          label={`Chessboard. ${line()} Arrow keys go from square to square, Enter picks a piece and puts it down.`}
          onMove={(m) => setState((s) => ({ ...s, moves: [...s.moves, m] }))}
        />
      </div>

      <div className="play-controls lg:col-span-4 print:hidden">
        <p className="mt-3 min-h-[2.8em] font-semibold leading-snug lg:mt-6 lg:text-lead lg:leading-snug" aria-live="polite" aria-atomic="true">
          {line()}
        </p>
        <div className="mt-1 flex gap-2 lg:mt-4">
          <Press onClick={takeBack} disabled={!canTakeBack} className="max-xl:px-2">
            Take back
          </Press>
          <Press onClick={() => setState((s) => ({ ...s, moves: [], answer: false }))} disabled={!state.moves.length && !state.answer} className="max-xl:px-2">
            Start over
          </Press>
          {next ? (
            <Press onClick={() => go(next)} className="border-ink bg-ink text-paper hover:bg-out max-xl:px-2">
              {next === "game" ? "Full game" : "Next one"}
            </Press>
          ) : puzzle ? (
            <Press onClick={() => setState((s) => ({ ...s, moves: [], answer: true }))} disabled={state.answer} className="max-xl:px-2">
              Show answer
            </Press>
          ) : (
            <Press onClick={() => setState((s) => ({ ...s, black: !s.black }))} disabled={!!over} className="max-xl:px-2">
              Change sides
            </Press>
          )}
        </div>
        <div className="mt-4 flex flex-col gap-3 lg:mt-8 [&_button]:px-1.5 xl:[&_button]:min-w-[5.5rem]">
          <Choice label="Which position" options={ids.map((id) => [id, POSITIONS.find((p) => p.id === id)?.place ?? "Full\u00a0game"] as const)} value={state.id} onChange={go} />
          {!puzzle && (
            <Choice
              label="Opponent"
              options={[["easy", "Easy"], ["hard", "Hard"]] as const}
              value={state.hard ? "hard" : "easy"}
              onChange={(v) => setState((s) => ({ ...s, hard: v === "hard" }))}
            />
          )}
        </div>
        <ol ref={score} className="narrow mt-4 max-h-[7.25em] min-h-[1.45em] overflow-y-auto text-note text-mute" aria-label="Moves">
          {game.sans.map((san, i) =>
            i % 2 ? null : (
              <li key={i} className="mr-3 inline-block">
                {offset + i / 2}. {san}
                {game.sans[i + 1] ? ` ${game.sans[i + 1]}` : ""}
              </li>
            ),
          )}
        </ol>
        <p className="narrow min-h-[2.9em] text-note text-mute">
          {last && last.nodes > 1 ? `For its last move the engine read ${commas(last.nodes)} positions in ${Math.max(1, Math.round(last.ms))} milliseconds, ${last.depth}\u00a0half moves deep.` : ""}
        </p>
      </div>
    </article>
  )
}
