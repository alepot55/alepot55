"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import "@alepot55/chessboardjs/dist/chessboard.css"

interface Board {
  reset: (opts?: { animate?: boolean }) => void
  undoMove: (opts?: { animate?: boolean }) => unknown
  getHistory: () => string[]
  turn: () => "w" | "b"
  isGameOver: () => boolean
  isCheckmate: () => boolean
  isDraw: () => boolean
  inCheck: () => boolean
  destroy: () => void
  flip: (opts?: { animate?: boolean; mode?: string }) => void
}

// chessboard.css paints squares from these properties, which the library writes on <html>.
// Declaring them on the container shadows that for this board only.
const PAINT = {
  "--whiteSquare": "#f4f4f4",
  "--blackSquare": "#c4c4c4",
  "--selectedSquareWhite": "#8ecbae",
  "--selectedSquareBlack": "#6db894",
  "--movedSquareWhite": "#d6ebe0",
  "--movedSquareBlack": "#a5cdb9",
  "--choiceSquare": "#ffffff",
  "--coverSquare": "rgb(0 0 0 / 0.55)",
  "--hintColor": "rgb(0 133 74 / 0.75)",
} as CSSProperties

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

function status(b: Board): string {
  const side = b.turn() === "w" ? "White" : "Black"
  if (b.isCheckmate()) return `Checkmate, ${side === "White" ? "Black" : "White"} wins`
  if (b.isDraw()) return "Draw"
  if (b.isGameOver()) return "Game over"
  return b.inCheck() ? `Check, ${side} to move` : `${side} to move`
}

/** The published package, running. */
export function Chess() {
  const board = useRef<Board | null>(null)
  const [moves, setMoves] = useState<string[]>([])
  const [line, setLine] = useState("White to move")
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
    const pieces = new MutationObserver(name)
    pieces.observe(document.getElementById("chess-board")!, { childList: true, subtree: true })
    import("@alepot55/chessboardjs").then((mod) => {
      if (gone) return
      const Chessboard = mod.default || mod.Chessboard
      board.current = Chessboard("chess-board", {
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
      }) as unknown as Board
      read()
    })
    return () => {
      gone = true
      pieces.disconnect()
      try {
        board.current?.destroy()
      } catch {
        /* the library throws when its container is already gone */
      }
      board.current = null
    }
  }, [read])

  const act = (f: (b: Board) => void) => () => {
    if (!board.current) return
    f(board.current)
    read()
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,34rem)_1fr] md:gap-10">
      <div id="chess-board" role="img" aria-label={`Chessboard. ${line}.`} style={PAINT} className="aspect-square w-full" />
      <div className="flex min-w-0 flex-col">
        <p className="text-lead" aria-live="polite">
          {line}
        </p>
        <p ref={list} className="narrow mt-2 max-h-28 overflow-y-auto text-note text-mute md:max-h-80">
          {moves.length === 0
            ? "Tap a piece to see where it can go."
            : moves.map((m, i) => (
                <span key={i} className={i === moves.length - 1 ? "text-ink" : ""}>
                  {i % 2 === 0 ? `${i / 2 + 1}. ` : ""}
                  {m}{" "}
                </span>
              ))}
        </p>
        <div className="mt-3 flex gap-6 text-note md:mt-auto">
          {(
            [
              ["Undo", act((b) => b.undoMove())],
              ["Flip", act((b) => b.flip())],
              ["Start over", act((b) => b.reset())],
            ] as const
          ).map(([label, run]) => (
            <button key={label} type="button" onClick={run} className="link h-11">
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
