"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

/** where each row was left, for the reader who comes back from a page */
const kept = new Map<string, number>()

/** Works side by side: a grid on a wide screen, and on a phone a row that goes under the thumb. */
export function Row({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = row.current!
    el.scrollTo({ left: kept.get(id) ?? 0, behavior: "instant" })
    const keep = () => kept.set(id, el.scrollLeft)
    el.addEventListener("scroll", keep, { passive: true })
    return () => el.removeEventListener("scroll", keep)
  }, [id])

  return (
    <div ref={row} className={`row ${className}`}>
      {children}
    </div>
  )
}
