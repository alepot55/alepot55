"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { base } from "@/lib/site"

/** a page that takes longer than this to arrive comes in without a transition */
const PATIENCE = 350

const strip = (path: string) => (base && path.startsWith(base) ? path.slice(base.length) || "/" : path)
const inView = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight
}

/**
 * Name the title and the figure of a work, so the browser moves them from where they are on this
 * page to where they are on the next. `within` is what was clicked, when the page shows it twice.
 */
function mark(work: string, within?: Element | null): HTMLElement[] {
  const root = within ?? document.querySelector(`[data-work="${work}"]`)
  const marked: HTMLElement[] = []
  for (const part of ["title", "figure"]) {
    const el = root?.querySelector<HTMLElement>(`[data-part="${part}"]`)
    if (!el || !inView(el)) continue
    el.style.viewTransitionName = `work-${part}`
    marked.push(el)
  }
  return marked
}

/**
 * Going from one page to another: the work that was opened moves into its page, and back, while the
 * rest fades. Without the View Transitions API, or with reduced motion, links work as they always do.
 */
export function Transitions() {
  const router = useRouter()
  const pathname = usePathname()
  const arrived = useRef<(() => void) | null>(null)
  /** where each page was left, and for which one */
  const places = useRef(new Map<string, { y: number; to: string }>())
  const last = useRef(pathname)

  useLayoutEffect(() => {
    last.current = pathname
    arrived.current?.()
    arrived.current = null
  }, [pathname])

  useEffect(() => {
    // a page is fetched as soon as a hand is on its link, so it is there at the click
    const onReach = (e: Event) => {
      const a = e.target instanceof Element && e.target.closest<HTMLAnchorElement>("a[href]")
      if (a && !a.target && a.origin === location.origin && a.pathname.startsWith(`${base}/`) && a.pathname !== location.pathname && a.pathname.endsWith("/"))
        router.prefetch(strip(a.pathname))
    }
    window.addEventListener("pointerover", onReach, { passive: true })
    window.addEventListener("focusin", onReach)
    return () => {
      window.removeEventListener("pointerover", onReach)
      window.removeEventListener("focusin", onReach)
    }
  }, [router])

  useEffect(() => {
    if (!("startViewTransition" in document)) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    let replayed = false
    /** a move the browser has not started yet: a newer one takes its place */
    let waiting: { dropped?: boolean } | null = null
    const drop = () => {
      if (waiting) waiting.dropped = true
      waiting = null
    }

    const go = (to: string, within: Element | null, move: () => void, back?: { y: number; to: string }) => {
      const from = last.current
      // the work both pages show: the one opened, or on the way back the one it was opened from
      const work = to === "/" || (from !== "/" && back?.to === from) ? from : to
      places.current.set(from, { y: window.scrollY, to })
      drop()
      const mine: { dropped?: boolean } = {}
      waiting = mine
      let marked = mark(work, within)
      const transition = document.startViewTransition(async () => {
        if (mine.dropped) return
        waiting = null
        const commit = new Promise<void>((resolve) => (arrived.current = resolve))
        move()
        await Promise.race([commit, new Promise((r) => setTimeout(r, PATIENCE))])
        marked.forEach((el) => (el.style.viewTransitionName = ""))
        if (last.current !== to) return
        if (back) window.scrollTo({ top: back.y, behavior: "instant" })
        marked = mark(work)
      })
      transition.finished.finally(() => marked.forEach((el) => (el.style.viewTransitionName = "")))
      // a second click during a transition skips the first, which is not an error
      transition.ready.catch(() => {})
      transition.updateCallbackDone.catch(() => {})
    }

    // on the way down, before Link sees the click: Link leaves a prevented click alone
    const onClick = (e: MouseEvent) => {
      if (calm.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target instanceof Element && e.target.closest<HTMLAnchorElement>("a[href]")
      if (!a || a.target || a.origin !== location.origin || !a.pathname.startsWith(`${base}/`) || a.pathname === location.pathname) return
      e.preventDefault()
      const to = strip(a.pathname)
      const card = a.closest("[data-work]")
      go(to, card?.getAttribute("data-work") === to ? card : null, () => router.push(to + a.hash))
    }

    // back and forward: held until the picture of the old page is taken, then given to Next
    const onPopState = (e: PopStateEvent) => {
      if (replayed) return
      drop()
      const to = strip(location.pathname)
      if (calm.matches || e.hasUAVisualTransition || !e.state?.__NA || to === last.current) return
      e.stopImmediatePropagation()
      go(
        to,
        null,
        () => {
          replayed = true
          window.dispatchEvent(new PopStateEvent("popstate", { state: e.state }))
          replayed = false
        },
        places.current.get(to),
      )
    }

    window.addEventListener("click", onClick, true)
    window.addEventListener("popstate", onPopState, true)
    return () => {
      window.removeEventListener("click", onClick, true)
      window.removeEventListener("popstate", onPopState, true)
    }
  }, [router])

  return null
}
