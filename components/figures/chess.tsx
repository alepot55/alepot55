"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import type { ChessboardInstance } from "@alepot55/chessboardjs"
import "@alepot55/chessboardjs/dist/chessboard.css"
import { ChessStill } from "@/components/figures/chess-still"
import { Press } from "@/components/figures/controls"
import { base } from "@/lib/site"

// chessboard.css paints squares from these properties, which the library writes on <html>.
// Declaring them on the container shadows that for this board only.
// The package calls a1 white, so the light colour goes to its black squares and the dark one to its white.
export const PAINT = {
  "--whiteSquare": "var(--square-dark)",
  "--blackSquare": "var(--square-light)",
  "--selectedSquareWhite": "color-mix(in srgb, var(--square-mark) 85%, var(--square-dark))",
  "--selectedSquareBlack": "color-mix(in srgb, var(--square-mark) 65%, var(--square-light))",
  "--movedSquareWhite": "color-mix(in srgb, var(--square-mark) 40%, var(--square-dark))",
  "--movedSquareBlack": "color-mix(in srgb, var(--square-mark) 25%, var(--square-light))",
  "--choiceSquare": "var(--square-light)",
  // a shadow over the rest of the board while a pawn is promoted, by day and by night
  "--coverSquare": "rgb(0 0 0 / 0.55)",
  "--hintColor": "var(--square-hint)",
  // the library measures the board once. In these units it follows its column, and fits under the bar
  "--dimBoard": "min(100cqw, max(20rem, 100svh - 11rem))",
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

const said = (v: unknown) => JSON.stringify(v) ?? "undefined"

// methods of the package, and what each one answers
const CALLS: [string, (b: ChessboardInstance) => string][] = [
  ['movePiece("e2e4")', (b) => said(b.movePiece("e2e4"))],
  ['getLegalMoves("g8")', (b) => `[${b.getLegalMoves("g8").map((m) => `{ san: "${m.san}", ... }`).join(", ")}]`],
  ["turn()", (b) => said(b.turn())],
  ["isCheckmate()", (b) => said(b.isCheckmate())],
  ["fen()", (b) => said(b.fen())],
]

/** The published package, running. With `calls`, its methods can be called too. */
export function Chess({ calls }: { calls?: boolean }) {
  const board = useRef<ChessboardInstance | null>(null)
  const [moves, setMoves] = useState<string[]>([])
  const [line, setLine] = useState("White to move")
  const [answer, setAnswer] = useState("")
  const [ready, setReady] = useState(false)
  const list = useRef<HTMLParagraphElement>(null)

  const read = useCallback(() => {
    if (!board.current) return
    setMoves(board.current.getHistory())
    setLine(status(board.current))
  }, [])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [moves])

  useEffect(() => {
    let gone = false
    // the library draws its pieces without an alternative text; the board as a whole has one
    const name = () => document.querySelectorAll("#chess-board img:not([alt])").forEach((img) => img.setAttribute("alt", ""))
    const container = document.getElementById("chess-board")!
    const pieces = new MutationObserver(name)
    pieces.observe(container, { childList: true, subtree: true })
    // the library answers both the touch and the click of one tap, and the second undoes the first
    const once = (e: TouchEvent) => e.stopPropagation()
    container.addEventListener("touchstart", once, { capture: true, passive: true })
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
        onMoveEnd: () => {
          read()
          return true
        },
      })
      setReady(true)
      read()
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
      pieces.disconnect()
      container.removeEventListener("touchstart", once, { capture: true })
      try {
        board.current?.destroy()
      } catch {
        /* the library throws when its container is already gone */
      }
      board.current = null
    }
  }, [read])

  const act = (f: (b: ChessboardInstance) => void) => () => {
    if (!board.current) return
    f(board.current)
    read()
  }

  const call = (f: (b: ChessboardInstance) => string) => () => {
    if (!board.current) return
    try {
      setAnswer(f(board.current))
    } catch (e) {
      // an illegal move throws, and that is the answer
      setAnswer(e instanceof Error ? e.message : String(e))
    }
    read()
  }

  return (
    <div className="max-w-[max(20rem,calc(100svh-11rem))]">
      <div className="relative">
        <div id="chess-board" role="img" aria-label={`Chessboard. ${line}.`} style={PAINT} className="empty-board aspect-square" />
        {!ready && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <ChessStill />
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 text-note">
        <p className="font-semibold" aria-live="polite">
          {line}
        </p>
        <p ref={list} className="narrow order-last max-h-12 min-h-[1.45em] w-full overflow-y-auto text-mute">
          {moves.length === 0
            ? "Pick a piece to see where it can go."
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
              ["Undo", act((b) => b.undoMove())],
              ["Flip", act((b) => b.flip())],
              ["Start over", act((b) => b.reset())],
            ] as const
          ).map(([label, run]) => (
            <Press key={label} onClick={run}>
              {label}
            </Press>
          ))}
        </div>
      </div>
      {calls && (
        <div className="mt-4 bg-field p-4 font-mono text-data">
          <p className="font-sans text-note">Or play it from code:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CALLS.map(([code, run]) => (
              <Press key={code} onClick={call(run)} className="bg-paper font-mono text-data [font-stretch:100%]">
                {code}
              </Press>
            ))}
          </div>
          <p className="mt-3 line-clamp-3 h-[4.05em] break-all text-mute" aria-live="polite">
            {answer || "The answer of the library comes here."}
          </p>
        </div>
      )}
    </div>
  )
}
