"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import type { ChessboardInstance } from "@alepot55/chessboardjs"
import "@alepot55/chessboardjs/dist/chessboard.css"
import { PAINT } from "@/components/figures/chess"
import { Position } from "@/lib/chess/engine"
import { base } from "@/lib/site"

const NAMES: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" }
const HOME = "game-board"

/** the squares in the order they are read, for the side at the bottom */
const squares = (black: boolean) =>
  Array.from({ length: 64 }, (_, i) => (black ? 63 - i : i)).map((i) => String.fromCharCode(97 + (i & 7)) + (8 - (i >> 3)))

const square = (id: string) => document.querySelector<HTMLElement>(`#${HOME} #${id}`)
const picked = () => document.querySelector(`#${HOME} .selectedSquareWhite, #${HOME} .selectedSquareBlack`)?.id ?? null
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** a finger that moves this far drags the piece. Less is a tap. */
const SLIP = 8

/**
 * My package draws the board and moves the pieces. Around it, what the package does not do: a finger
 * can drag, the keyboard and a screen reader can play, the last move stays marked for both sides, and
 * the board is a picture until the package has arrived.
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
  const shown = useRef({ start, line: "" })
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [at, setAt] = useState(black ? "e7" : "e2")
  const [chosen, setChosen] = useState<string | null>(null)
  const early = useRef<string | null>(null)
  const report = useRef(onMove)
  report.current = onMove

  const position = useMemo(() => {
    const p = new Position(start)
    moves.forEach((m) => p.play(m))
    return p
  }, [start, moves])
  // only the first picture is drawn here: afterwards the board belongs to the package
  const [still] = useState(position)
  const first = useRef({ fen: position.fen(), black })

  useEffect(() => {
    let gone = false
    const box = document.getElementById(HOME)!
    // the package gives its pieces no alternative text. The names are on the squares below
    const nameless = new MutationObserver(() => box.querySelectorAll("img:not([alt])").forEach((img) => img.setAttribute("alt", "")))
    nameless.observe(box, { childList: true, subtree: true })
    // the package answers both the touch and the click of one tap, and the second undoes the first
    const once = (e: TouchEvent) => e.stopPropagation()
    box.addEventListener("touchstart", once, { capture: true, passive: true })
    import("@alepot55/chessboardjs")
      .then((mod) => {
        if (gone) return
        board.current = mod.default(HOME, {
          position: first.current.fen,
          orientation: first.current.black ? "b" : "w",
          size: "auto",
          piecesPath: `${base}/pieces`,
          moveTime: calm() ? 0 : 200,
          simultaneousAnimationDelay: 0,
          onMoveEnd: (m) => {
            const { from, to, promotion = "" } = m as { from: string; to: string; promotion?: string }
            shown.current.line += ` ${from}${to}${promotion}`
            setChosen(null)
            report.current(from + to + promotion)
          },
        })
        shown.current = { start: first.current.fen, line: "" }
        setReady(true)
      })
      .catch(() => setFailed(true))
    return () => {
      gone = true
      nameless.disconnect()
      box.removeEventListener("touchstart", once, { capture: true })
      try {
        board.current?.destroy()
      } catch {
        /* it throws when its container is already gone */
      }
      board.current = null
    }
  }, [])

  // the board follows the list of moves
  useLayoutEffect(() => {
    const b = board.current
    if (!ready || !b) return
    const line = moves.map((m) => ` ${m}`).join("")
    const last = moves[moves.length - 1]
    const was = shown.current
    b.setOrientation(black ? "b" : "w", { mode: "visual" })
    if (was.start !== start || was.line !== line) {
      if (was.start === start && was.line === line.slice(0, -last?.length - 1) && last) b.movePiece(last, { animate: !calm() })
      else b.setPosition(position.fen(), { animate: !calm() })
      shown.current = { start, line }
    }
    setChosen(null)
    for (const id of squares(false)) {
      const el = square(id)
      if (!el) continue
      const white = (id.charCodeAt(0) - 97 + Number(id[1])) % 2 === 1
      el.classList.remove("movedSquareWhite", "movedSquareBlack")
      if (last && (id === last.slice(0, 2) || id === last.slice(2, 4))) el.classList.add(white ? "movedSquareWhite" : "movedSquareBlack")
      // a finger on a piece that can move drags it, anywhere else it scrolls the page
      el.style.touchAction = !locked && position.at(id)?.[1] === (position.side ? "b" : "w") ? "none" : ""
    }
    if (early.current && !locked) square(early.current)?.click()
    early.current = null
  }, [ready, start, moves, black, locked, position])

  const order = squares(black)

  // ---- a finger that drags, told to the package as a mouse ----

  const drag = useRef<{ x: number; y: number; piece: Element; on: boolean } | null>(null)
  const mouse = (type: string, target: EventTarget, x: number, y: number) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
  const onPointerDown = (e: PointerEvent) => {
    if (!ready) {
      // the package is still on its way: the tap waits for it
      const r = e.currentTarget.getBoundingClientRect()
      const eighth = r.width / 8
      early.current = order[Math.floor((e.clientY - r.top) / eighth) * 8 + Math.floor((e.clientX - r.left) / eighth)] ?? null
      return
    }
    if (e.pointerType === "mouse" || !e.isPrimary || locked) return
    const piece = (e.target as Element).closest(".square")?.querySelector("img.piece")
    const id = piece?.closest(".square")?.id
    if (piece && id && position.at(id)?.[1] === (position.side ? "b" : "w")) drag.current = { x: e.clientX, y: e.clientY, piece, on: false }
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || !e.isPrimary) return
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < SLIP) return
      d.on = true
      mouse("mousedown", d.piece, d.x, d.y)
    }
    mouse("mousemove", document, e.clientX, e.clientY)
  }
  const onPointerEnd = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d?.on) return
    if (e.type === "pointercancel") mouse("mousemove", document, -1, -1)
    mouse("mouseup", window, e.clientX, e.clientY)
  }

  // ---- the keyboard: arrows go from square to square, Enter picks a piece and puts it down ----

  const press = useCallback(
    (id: string) => {
      if (locked) return
      const el = square(id)
      // a promotion lays its four pieces over the squares, and those take the click
      const target = el?.querySelector<HTMLElement>(".choice, .cover") ?? el
      target?.click()
      setChosen(picked())
    },
    [locked],
  )
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]
    if (!step) return
    e.preventDefault()
    const i = order.indexOf(at)
    const to = i + step
    if (to < 0 || to > 63 || (Math.abs(step) === 1 && to >> 3 !== i >> 3)) return
    setAt(order[to])
    document.getElementById(`at-${order[to]}`)?.focus()
  }
  const goes = new Set(chosen ? position.moves().filter((m) => m.startsWith(chosen)).map((m) => m.slice(2, 4)) : [])
  const says = (id: string) => {
    const piece = position.at(id)
    const what = piece ? `${piece[1] === "w" ? "white" : "black"} ${NAMES[piece[0]]}` : "empty"
    return `${id}, ${what}${chosen === id ? ", picked" : goes.has(id) ? ", it can go here" : ""}`
  }

  return (
    <div
      className="figure relative select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={() => setChosen(picked())}
    >
      <div id={HOME} aria-hidden="true" style={{ ...PAINT, "--dimBoard": "100cqw", pointerEvents: locked ? "none" : undefined } as CSSProperties} className="empty-board aspect-square" />
      {!ready && (
        <div className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-8" aria-hidden="true">
          {squares(first.current.black).map((id) => {
            const piece = still.at(id)
            return <span key={id}>{piece && <img src={`${base}/pieces/${piece}.svg`} alt="" width={45} height={45} className="h-full w-full p-[5%]" />}</span>
          })}
        </div>
      )}
      <div role="group" aria-label={label} onKeyDown={onKeyDown} className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-8">
        {order.map((id) => (
          <button
            key={id}
            id={`at-${id}`}
            type="button"
            tabIndex={id === at ? 0 : -1}
            aria-label={says(id)}
            onFocus={() => setAt(id)}
            onClick={(e) => {
              e.stopPropagation()
              press(id)
            }}
            className="-outline-offset-4 focus-visible:outline-[3px] focus-visible:outline-ink"
          />
        ))}
      </div>
      {failed && <p className="absolute inset-x-0 bottom-0 bg-paper p-3 text-note">The board did not load. Reload the page to try again.</p>}
    </div>
  )
}
