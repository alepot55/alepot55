"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * A figure draws once, when it comes into view. Only the ones below the screen are armed, so
 * nothing in sight ever disappears, and without scripts every figure is simply there.
 */
export function Draw() {
  const pathname = usePathname()
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.removeAttribute("data-armed")
          seen.unobserve(e.target)
        }
      },
      // under a thumb the page stops anywhere, and a figure in sight must not be missing
      { rootMargin: window.innerWidth < 768 ? "0px 0px -6% 0px" : "0px 0px -18% 0px" },
    )
    const armed = [...document.querySelectorAll(".figure")].filter((f) => f.getBoundingClientRect().top > window.innerHeight)
    armed.forEach((f) => {
      f.setAttribute("data-armed", "")
      seen.observe(f)
    })
    return () => {
      seen.disconnect()
      armed.forEach((f) => f.removeAttribute("data-armed"))
    }
  }, [pathname])
  return null
}
