import type { MouseEvent } from "react"

const clamp = (n: number, most: number) => Math.min(most, Math.max(0, n))

/** Where the pointer is in the element that listens: `x` from 0 at its left edge to 1 at its right one, `y` from its top. */
export function within({ currentTarget, clientX, clientY }: MouseEvent) {
  const { left, top, width, height } = currentTarget.getBoundingClientRect()
  return { x: clamp((clientX - left) / width, 1), y: clamp((clientY - top) / height, 1) }
}

/** Which of `n` equal parts that is, from 0 */
export const part = (at: number, n: number) => clamp(Math.floor(at * n), n - 1)
