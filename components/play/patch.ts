import type { ChessboardInstance } from "@alepot55/chessboardjs"

/** the settings of a board where the pieces are at once where they go */
export const STILL = { moveTime: 0, snapbackTime: 0, dropCenterTime: 0, captureStyle: "instant", appearanceStyle: "instant" } as const

/** What the package gets wrong around its board, put right in the page. It answers with the way to undo it. */
export function patch(box: HTMLElement) {
  // its pieces have no alternative text, which a screen reader fills with the name of the file
  const nameless = new MutationObserver(() => box.querySelectorAll("img:not([alt])").forEach((img) => img.setAttribute("alt", "")))
  nameless.observe(box, { childList: true, subtree: true })
  // it answers both the touch and the click of one tap, and the second undoes the first
  const once = (e: TouchEvent) => e.stopPropagation()
  box.addEventListener("touchstart", once, { capture: true, passive: true })
  // it takes its size from a length. Browsers before 2022 do not know the one of PAINT, which follows the column
  const sized = CSS.supports("width", "1cqw") ? null : new ResizeObserver(() => box.style.setProperty("--dimBoard", `${box.parentElement!.clientWidth}px`))
  sized?.observe(box.parentElement!)
  return () => {
    nameless.disconnect()
    box.removeEventListener("touchstart", once, { capture: true })
    sized?.disconnect()
  }
}

/** The two squares of the last move, "e2e4", and no others: the package marks only what a hand plays, and keeps the mark when it is taken back. */
export function moved(box: HTMLElement, move = "") {
  box.querySelectorAll(".square").forEach(({ id, classList }) => {
    const last = id === move.slice(0, 2) || id === move.slice(2, 4)
    // the package calls a1 white
    const white = (id.charCodeAt(0) - 97 + Number(id[1])) % 2 === 1
    classList.toggle("movedSquareWhite", last && white)
    classList.toggle("movedSquareBlack", last && !white)
  })
}

/** a finger that moves this far drags the piece. Less is a tap. */
const SLIP = 8

/**
 * The package drags with a mouse only: this tells it what a finger does, as a mouse would. `mine` says whether the piece on a
 * square can be picked. It answers with the way to mark those squares, after each move, and with the way to undo it all.
 */
export function fingers(box: HTMLElement, mine: (square: string) => boolean) {
  let drag: { x: number; y: number; piece: Element; on: boolean } | null = null
  const mouse = (type: string, target: EventTarget, x: number, y: number) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }))
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || !e.isPrimary) return
    const square = (e.target as Element).closest(".square")
    const piece = square?.querySelector("img.piece")
    if (piece && mine(square!.id)) drag = { x: e.clientX, y: e.clientY, piece, on: false }
  }
  const move = (e: PointerEvent) => {
    if (!drag || !e.isPrimary) return
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < SLIP) return
      drag.on = true
      mouse("mousedown", drag.piece, drag.x, drag.y)
    }
    mouse("mousemove", document, e.clientX, e.clientY)
  }
  const end = (e: PointerEvent) => {
    const was = drag
    drag = null
    if (!was?.on) return
    if (e.type === "pointercancel") mouse("mousemove", document, -1, -1)
    mouse("mouseup", window, e.clientX, e.clientY)
  }
  box.addEventListener("pointerdown", down)
  box.addEventListener("pointermove", move)
  box.addEventListener("pointerup", end)
  box.addEventListener("pointercancel", end)
  return {
    // a finger on a piece that can move drags it, anywhere else it scrolls the page
    mark: () => box.querySelectorAll<HTMLElement>(".square").forEach((s) => (s.style.touchAction = mine(s.id) ? "none" : "")),
    undo: () => {
      box.removeEventListener("pointerdown", down)
      box.removeEventListener("pointermove", move)
      box.removeEventListener("pointerup", end)
      box.removeEventListener("pointercancel", end)
    },
  }
}

export function destroy(board: ChessboardInstance | null) {
  try {
    board?.destroy()
  } catch {
    /* it throws when its container is already gone */
  }
}
