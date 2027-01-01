"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react"
import type { ChessboardInstance, SquareId } from "@alepot55/chessboardjs"
import "@alepot55/chessboardjs/style.css"
import { PAINT } from "@/app/projects/chessboard-js/figures/chess"
import { Position } from "@/lib/chess/engine"
import { base } from "@/lib/site"
import { part, within } from "@/lib/pointer"

const HOME = "game-board"

/** the squares in the order they are read, for the side at the bottom */
const squares = (black: boolean) =>
  Array.from({ length: 64 }, (_, i) => (black ? 63 - i : i)).map((i) => (String.fromCharCode(97 + (i & 7)) + (8 - (i >> 3))) as SquareId)

/**
 * My package draws the board and moves the pieces, for a mouse, a finger, the keyboard and a screen reader. Around it, a picture
 * of the board until the package has arrived, and a list of moves that the board follows.
 */
export function Board({
  start,
  moves,
  black,
  locked,
  label,
  onMove,
}: {
  /** the position the moves begin from */
  start: string
  moves: string[]
  /** Black is at the bottom */
  black: boolean
  /** it is not the reader who moves */
  locked: boolean
  label: string
  onMove: (move: string) => void
}) {
  const board = useRef<ChessboardInstance | null>(null)
  /** what the package shows, so a change is played as one move whenever it is one */
  const shown = useRef({ start, moves: [] as string[] })
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const early = useRef<string | null>(null)
  const report = useRef(onMove)
  report.current = onMove

  // only the first picture is drawn here: afterwards the board belongs to the package
  const [first] = useState({ start, black })
  const still = useMemo(() => new Position(first.start), [first])

  useEffect(() => {
    let gone = false
    import("@alepot55/chessboardjs")
      .then((mod) => {
        if (gone) return
        board.current = mod.default(HOME, {
          position: first.start,
          orientation: first.black ? "b" : "w",
          size: "auto",
          piecesPath: `${base}/pieces`,
          moveTime: 200,
          simultaneousAnimationDelay: 0,
          movableColors: "none",
          // the element is an image until the package is here
          keyboard: true,
          // the page says each move by itself
          labels: { move: () => "", undone: "" },
          onMoveEnd: ({ from, to, promotion = "" }) => {
            const move = from + to + promotion
            shown.current.moves = [...shown.current.moves, move]
            report.current(move)
          },
        })
        shown.current = { start: first.start, moves: [] }
        setReady(true)
      })
      .catch(() => setFailed(true))
    return () => {
      gone = true
      board.current?.destroy()
      board.current = null
    }
  }, [first])

  // the board follows the list of moves
  useLayoutEffect(() => {
    const b = board.current
    if (!ready || !b) return
    b.setOrientation(black ? "b" : "w", { mode: "visual" })
    const was = shown.current
    let same = 0
    while (same < was.moves.length && was.moves[same] === moves[same]) same++
    if (was.start !== start || was.moves.length - same > 2) {
      b.setPosition(start)
      same = 0
    } else for (let i = was.moves.length; i > same; i--) b.undoMove()
    // one move is seen, a game that comes back from its address is not
    for (const m of moves.slice(same)) b.movePiece(m, { animate: moves.length - same === 1 })
    shown.current = { start, moves }
    b.setConfig({ movableColors: locked ? "none" : black ? "b" : "w" })
    if (early.current && !locked) document.querySelector<HTMLElement>(`#${HOME} #${early.current}`)?.click()
    early.current = null
  }, [ready, start, moves, black, locked])

  // the package is still on its way: the tap waits for it
  const onPointerDown = (e: PointerEvent) => {
    if (ready) return
    const { x, y } = within(e)
    early.current = squares(black)[part(y, 8) * 8 + part(x, 8)]
  }

  return (
    <div className="figure relative select-none [overflow-anchor:none]" onPointerDown={onPointerDown}>
      <div id={HOME} role="img" aria-label={label} style={PAINT} className="empty-board aspect-square" />
      {!ready && (
        <div className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-8" aria-hidden="true">
          {squares(first.black).map((id) => {
            const piece = still.at(id)
            return <span key={id}>{piece && <img src={`${base}/pieces/${piece}.svg`} alt="" width={45} height={45} className="h-full w-full p-[5%]" />}</span>
          })}
        </div>
      )}
      {failed && <p className="absolute inset-x-0 bottom-0 bg-paper p-3 text-note">The board did not load. Reload the page to try again.</p>}
    </div>
  )
}
