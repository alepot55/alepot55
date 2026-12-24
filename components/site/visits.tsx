"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

const COUNT = "https://alepot55.goatcounter.com/count"
const PUBLIC = ["alessandropotenza.com", "alepot55.github.io"]

/**
 * Counts a page when it opens: its address, its title, the page it was reached from and the width of the screen. No cookie, and
 * nothing that tells one reader from another. The site has two addresses and a page has the same name at both.
 *
 * To leave a browser out of the count, open any page there once with #toggle-goatcounter at the end of the address.
 */
export function Visits() {
  const path = usePathname()
  const from = useRef<string | null>(null)
  useEffect(() => {
    if (!PUBLIC.includes(location.hostname) || navigator.webdriver) return
    try {
      if (location.hash === "#toggle-goatcounter") localStorage.skipgc = localStorage.skipgc === "t" ? "f" : "t"
      if (localStorage.skipgc === "t") return
    } catch {
      // a browser that keeps nothing is counted
    }
    // only the first page has somewhere to come from: after it the reader is inside the site
    const referrer = from.current === null ? document.referrer : ""
    if (from.current === path) return
    from.current = path
    // the title of the page that is coming is written a moment after its address
    const wait = setTimeout(() => {
      const visit = { p: path, t: document.title, r: referrer, s: String(screen.width), rnd: Math.random().toString(36).slice(2, 7) }
      navigator.sendBeacon(`${COUNT}?${new URLSearchParams(visit)}`)
    }, 600)
    return () => clearTimeout(wait)
  }, [path])
  return null
}
