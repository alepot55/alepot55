import type { ChessboardInstance } from "@alepot55/chessboardjs"

/** the reader asked the system for less motion */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** the settings of a board where the pieces are at once where they go */
export const STILL = { moveTime: 0, snapbackTime: 0, dropCenterTime: 0, captureStyle: "instant", appearanceStyle: "instant" } as const

/** What my package gets wrong around its board, put right in the page. It answers with the way to undo it. */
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

export function destroy(board: ChessboardInstance | null) {
  try {
    board?.destroy()
  } catch {
    /* it throws when its container is already gone */
  }
}
