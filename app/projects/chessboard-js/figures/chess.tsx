"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import type { ChessboardInstance } from "@alepot55/chessboardjs"
import "@alepot55/chessboardjs/dist/chessboard.css"
import { ChessStill } from "./chess-still"
import { Press } from "@/components/figures/controls"
import { STILL, destroy, fingers, moved, patch } from "@/components/play/patch"
import { calm } from "@/lib/fade"
import { base } from "@/lib/site"

// chessboard.css paints squares from these properties, which the library writes on <html>.
// Declaring them on the container shadows that for this board only.
export const PAINT = {
  "--whiteSquare": "var(--square-light)",
  "--blackSquare": "var(--square-dark)",
  "--selectedSquareWhite": "color-mix(in srgb, var(--square-mark) 65%, var(--square-light))",
  "--selectedSquareBlack": "color-mix(in srgb, var(--square-mark) 85%, var(--square-dark))",
  "--movedSquareWhite": "color-mix(in srgb, var(--square-mark) 25%, var(--square-light))",
  "--movedSquareBlack": "color-mix(in srgb, var(--square-mark) 40%, var(--square-dark))",
  "--choiceSquare": "var(--square-light)",
  // a shadow over the rest of the board while a pawn is promoted, by day and by night
  "--coverSquare": "rgb(0 0 0 / 0.55)",
  "--hintColor": "var(--square-hint)",
  // the library measures the board once. In these units it follows its column, and fits under the bar
  "--dimBoard": "var(--board)",
  "--square-size": "calc(var(--dimBoard) / 8)",
  width: "var(--dimBoard)",
} as CSSProperties

function status(b: ChessboardInstance): string {
  const side = b.turn() === "w" ? "White" : "Black"
  if (b.isCheckmate()) return `Checkmate, ${side === "White" ? "Black" : "White"} wins`
  if (b.isDraw()) return "Draw"
  if (b.isGameOver()) return "Game over"
  return b.inCheck() ? `Check, ${side} to move` : `${side} to move`
}

/** a finger has two ways to try, and one works on every board of the site */
function Hint() {
  return (
    <>
      <span className="[@media(pointer:coarse)]:hidden">Pick a piece to see where it can go.</span>
      <span className="hidden [@media(pointer:coarse)]:inline">Tap a piece, then a square.</span>
    </>
  )
}

type Move = { san: string; from: string; to: string }
const isMove = (v: unknown): v is Move => typeof v === "object" && v !== null && "san" in v

/** what a method answers, as the console would print it. A move has more in it, and the dots say so */
function said(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map((m: Move) => `{ san: "${m.san}", ... }`).join(", ")}]`
  return isMove(v) ? `{ san: "${v.san}", from: "${v.from}", to: "${v.to}", ... }` : JSON.stringify(v)
}

/** methods of the package, for the side that moves */
const calls = (white: boolean): [string, (b: ChessboardInstance) => unknown][] => {
  const [pawn, knight] = white ? ["e2e4", "g1"] : ["e7e5", "g8"]
  return [
    [`movePiece("${pawn}")`, (b) => b.movePiece(pawn)],
    [`getLegalMoves("${knight}")`, (b) => b.getLegalMoves(knight)],
    ["turn()", (b) => b.turn()],
    ["isCheckmate()", (b) => b.isCheckmate()],
    ["fen()", (b) => b.fen()],
  ]
}

/**
 * The published package, running. On its own page (`code`) its methods can be called too, and a finger can drag a piece. On the
 * home page the board stands in a row that a finger swipes, so there a tap picks a piece and a tap puts it down.
 */
export function Chess({ code = false }: { code?: boolean }) {
  const board = useRef<ChessboardInstance | null>(null)
  const hand = useRef<ReturnType<typeof fingers> | null>(null)
  const [moves, setMoves] = useState<string[]>([])
  const [line, setLine] = useState("White to move")
  // what was called, what it said, and the position it said it of: on another one it is no longer true
  const [answer, setAnswer] = useState({ call: "", said: "", fen: "" })
  const [fen, setFen] = useState("")
  const [ready, setReady] = useState(false)
  const list = useRef<HTMLParagraphElement>(null)
  /** the squares of each move, "e2e4": the history of the package has only their names */
  const squares = useRef<string[]>([])

  /** the board after something happened to it. `move` is the one just played, if it was that */
  const read = useCallback((move?: unknown) => {
    const b = board.current
    if (!b) return
    const history = b.getHistory()
    squares.current.length = history.length
    if (isMove(move)) squares.current[history.length - 1] = move.from + move.to
    moved(document.getElementById("chess-board")!, squares.current[history.length - 1])
    if (history.length) setReady(true)
    setMoves(history)
    setFen(b.fen())
    setLine(status(b))
    hand.current?.mark()
  }, [])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [moves])

  useEffect(() => {
    let gone = false
    const container = document.getElementById("chess-board")!
    const unpatch = patch(container)
    if (code)
      hand.current = fingers(container, (square) => {
        const b = board.current
        return !!b && !b.isGameOver() && b.getPiece(square)?.[0] === b.turn()
      })
    let begun = false
    const start = async () => {
      if (begun) return
      begun = true
      const mod = await import("@alepot55/chessboardjs")
      if (gone) return
      board.current = mod.default("chess-board", {
        position: "start",
        size: "auto",
        orientation: "w",
        draggable: true,
        clickable: true,
        mode: "normal",
        hints: true,
        moveHighlight: true,
        piecesPath: `${base}/pieces`,
        ...(calm() ? STILL : {}),
        onMoveEnd: (move) => {
          read(move)
          return true
        },
      })
      read()
      // its pieces fade in. The drawing stays over them until they are all there, or the board would be empty for a moment
      const since = performance.now()
      const look = () => {
        if (gone) return
        const pieces = [...container.querySelectorAll<HTMLImageElement>("img.piece")]
        const there = pieces.length > 0 && pieces.every((p) => p.complete && getComputedStyle(p).opacity === "1" && !p.getAnimations().length)
        if (there || performance.now() - since > 1000) setReady(true)
        else requestAnimationFrame(look)
      }
      requestAnimationFrame(() => requestAnimationFrame(look))
    }
    const go = () => {
      window.removeEventListener("scroll", still)
      start().catch(() => setLine("The board did not load"))
    }
    // drawing the board takes long enough to be felt in a swipe, so it waits for the page to stop
    let quiet = 0
    const still = () => {
      clearTimeout(quiet)
      quiet = window.setTimeout(go, 160)
    }
    // the package is 90 KB of rules and animation, so it waits until the board is a screen away
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import("@alepot55/chessboardjs").catch(() => {})
        window.addEventListener("scroll", still, { passive: true })
        still()
      },
      { rootMargin: "100% 0px" },
    )
    near.observe(container)
    container.addEventListener("pointerdown", go, { once: true })
    return () => {
      gone = true
      clearTimeout(quiet)
      window.removeEventListener("scroll", still)
      container.removeEventListener("pointerdown", go)
      near.disconnect()
      unpatch()
      hand.current?.undo()
      hand.current = null
      destroy(board.current)
      board.current = null
    }
  }, [read, code])

  const act = (f: (b: ChessboardInstance) => void) => () => {
    if (!board.current) return
    f(board.current)
    read()
  }

  const call = (name: string, f: (b: ChessboardInstance) => unknown) => () => {
    const b = board.current
    if (!b) return
    let value: unknown
    let text: string
    try {
      value = f(b)
      text = said(value)
    } catch (e) {
      // an illegal move throws, and that is the answer
      text = e instanceof Error ? e.message : String(e)
    }
    setAnswer({ call: name, said: text, fen: b.fen() })
    read(value)
  }
  const answered = answer.said && answer.fen === fen

  const figure = (
    <>
      <div className="relative">
        <div id="chess-board" role="img" aria-label={`Chessboard. ${line}.`} style={PAINT} className="empty-board aspect-square [overflow-anchor:none]" />
        {!ready && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <ChessStill />
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 text-note sm:gap-y-2">
        <p className="font-semibold" aria-live="polite" aria-atomic="true">
          {line}
        </p>
        <p ref={list} className="narrow order-last max-h-12 min-h-[1.45em] w-full overflow-y-auto text-mute">
          {moves.length === 0
            ? <Hint />
            : moves.map((m, i) => (
                <span key={i} className={i === moves.length - 1 ? "text-ink" : ""}>
                  {i % 2 === 0 ? `${i / 2 + 1}. ` : ""}
                  {m}{" "}
                </span>
              ))}
        </p>
        <div className="flex gap-2 max-sm:order-last max-sm:mt-2 max-sm:w-full max-sm:[&>*]:flex-1">
          {(
            [
              ["Undo", act((b) => b.undoMove()), !moves.length],
              ["Flip", act((b) => b.flip()), false],
              ["Start over", act((b) => b.reset()), !moves.length],
            ] as const
          ).map(([label, run, nothing]) => (
            <Press key={label} onClick={run} disabled={nothing}>
              {label}
            </Press>
          ))}
        </div>
      </div>
    </>
  )
  if (!code) return <div className="w-[--board] [--board:min(100cqw,max(20rem,100svh-11rem))]">{figure}</div>
  return (
    // from 1280px the code stands beside the board, which leaves it room
    <div className="[--side:0rem] [--board:min(100cqw-var(--side),max(20rem,var(--room,100svh-6rem)-5rem))] xl:grid xl:grid-cols-[var(--board)_1fr] xl:gap-x-8 xl:[--side:18rem]">
      <div className="w-[--board]">{figure}</div>
      <div className="bg-field p-4 font-mono text-data max-xl:mt-4 max-xl:w-[--board] xl:self-start xl:p-5">
        <p className="font-sans text-note print:hidden">Or play it from code</p>
        <div className="mt-3 flex flex-wrap gap-2 xl:flex-col">
          {calls(moves.length % 2 === 0).map(([name, run], i) => (
            // the same button for the next move, so the focus stays on it
            <Press key={i} onClick={call(name, run)} className="bg-paper font-mono text-data [font-stretch:100%] max-sm:!flex-auto max-sm:px-2.5 xl:text-left">
              {name}
            </Press>
          ))}
        </div>
        <p className="mt-3 h-[5.4em] overflow-y-auto text-mute [overflow-wrap:anywhere] xl:h-[8.1em]" aria-live="polite" aria-atomic="true">
          {answered ? (
            <>
              {answer.call}
              <span className="block text-ink">{answer.said}</span>
            </>
          ) : (
            "The answer of the library comes here."
          )}
        </p>
      </div>
    </div>
  )
}
