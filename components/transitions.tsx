"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types"
import { base } from "@/lib/site"

/** a page that takes longer than this to arrive comes in without a transition */
const PATIENCE = 350

/** the part of the Navigation API used here, which TypeScript does not know yet */
interface Entry {
  key: string
}
interface Traverse extends Event {
  navigationType: string
  canIntercept: boolean
  destination: { key: string; url: string }
  intercept(o: { scroll: "manual"; focusReset: "manual" }): void
}
type Nav = EventTarget & { currentEntry: Entry | null }
const nav = () => (window as unknown as { navigation?: Nav }).navigation

const strip = (path: string) => (base && path.startsWith(base) ? path.slice(base.length) || "/" : path)
const inView = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight
}

/** where each entry of the history was left, and for which page. It outlives a reload. */
interface Place {
  y: number
  to: string
}
const STORE = "places"
const places = (): Record<string, Place> => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? "{}")
  } catch {
    return {}
  }
}
function leave(to: string) {
  const key = nav()?.currentEntry?.key
  if (!key) return
  try {
    sessionStorage.setItem(STORE, JSON.stringify({ ...places(), [key]: { y: window.scrollY, to } }))
  } catch {
    /* no storage: the browser keeps the place, as it does without this file */
  }
}

/**
 * Name the title and the figure of a work, so the browser moves them from where they are on this
 * page to where they are on the next. `within` is what was clicked, when the page shows it twice.
 */
function mark(work: string, within?: Element | null): HTMLElement[] {
  // the home page has some works twice, in the list and in their section: the one in sight is meant
  const root = within ?? [...document.querySelectorAll(`[data-work="${work}"]`)].find((w) => [...w.querySelectorAll("[data-part]")].some(inView))
  const marked: HTMLElement[] = []
  for (const part of ["title", "figure"]) {
    const el = root?.querySelector<HTMLElement>(`[data-part="${part}"]`)
    if (!el || !inView(el)) continue
    el.style.viewTransitionName = `work-${part}`
    marked.push(el)
  }
  return marked
}

/** the page is already in the browser, so it can come in without a wait */
const here = (a: HTMLAnchorElement) =>
  performance.getEntriesByType("resource").some((r) => r.name.startsWith(`${a.origin}${a.pathname}index.txt`) && (r as PerformanceResourceTiming).responseEnd > 0)

/**
 * Going from one page to another: the work that was opened moves into its page, and back, while the
 * rest fades. Without the View Transitions API, or with reduced motion, links work as they always do.
 */
export function Transitions() {
  const router = useRouter()
  const pathname = usePathname()
  const arrived = useRef<(() => void) | null>(null)
  const last = useRef(pathname)
  /** the place to go back to, once the page that has it is there */
  const back = useRef<Place | null>(null)
  /** what Next has written in the history for the page in sight */
  const written = useRef<unknown>(null)

  useLayoutEffect(() => {
    last.current = pathname
    written.current = window.history.state
    if (back.current) window.scrollTo({ top: back.current.y, behavior: "instant" })
    back.current = null
    arrived.current?.()
    arrived.current = null
  }, [pathname])

  useEffect(() => {
    // A link to a place on the page makes an entry with nothing written in it, and Next answers only to its own: a "back"
    // from another page to that entry changed the address and nothing else. So the entry gets what the page has
    const before = () => {
      if (window.history.state) written.current = window.history.state
    }
    const onPlace = () => {
      if (window.history.state) return
      if (strip(location.pathname) === last.current) window.history.replaceState(written.current, "")
      // made before this page could write in it, and of another page
      else location.reload()
    }
    window.addEventListener("click", before, true)
    window.addEventListener("popstate", onPlace, true)
    window.addEventListener("hashchange", onPlace)
    return () => {
      window.removeEventListener("click", before, true)
      window.removeEventListener("popstate", onPlace, true)
      window.removeEventListener("hashchange", onPlace)
    }
  }, [])

  useEffect(() => {
    // Link fetches what is in view. This is for the others. The kind matters: the default one throws
    // away what Link has fetched, and asks for it again while the reader waits
    const onReach = (e: Event) => {
      const a = e.target instanceof Element && e.target.closest<HTMLAnchorElement>("a[href]")
      if (a && !a.target && a.origin === location.origin && a.pathname.startsWith(`${base}/`) && a.pathname !== location.pathname && a.pathname.endsWith("/"))
        router.prefetch(strip(a.pathname), { kind: PrefetchKind.AUTO })
    }
    window.addEventListener("pointerover", onReach, { passive: true })
    window.addEventListener("focusin", onReach)
    return () => {
      window.removeEventListener("pointerover", onReach)
      window.removeEventListener("focusin", onReach)
    }
  }, [router])

  useEffect(() => {
    // the browser would scroll the old page to the place of the new one, before the new one is there
    const onNavigate = (event: Event) => {
      const e = event as Traverse
      if (e.navigationType !== "traverse" || !e.canIntercept) return
      const to = new URL(e.destination.url).pathname
      if (to === location.pathname) return
      leave(strip(to))
      back.current = places()[e.destination.key] ?? { y: 0, to: "" }
      e.intercept({ scroll: "manual", focusReset: "manual" })
    }
    const onLeave = (e: MouseEvent) => {
      const a = e.target instanceof Element && e.target.closest<HTMLAnchorElement>("a[href]")
      if (a && !a.target && a.origin === location.origin && a.pathname !== location.pathname) {
        leave(strip(a.pathname))
        back.current = null
      }
    }
    nav()?.addEventListener("navigate", onNavigate)
    window.addEventListener("click", onLeave, true)
    return () => {
      nav()?.removeEventListener("navigate", onNavigate)
      window.removeEventListener("click", onLeave, true)
    }
  }, [])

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

    const go = (to: string, within: Element | null, move: () => void, from_?: string) => {
      const from = last.current
      // the work both pages show: the one opened, or on the way back the one it was opened from
      const work = to === "/" || (from !== "/" && from_ === from) ? from : to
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
      if (!a || a.target || a.origin !== location.origin || !a.pathname.startsWith(`${base}/`) || a.pathname === location.pathname || !here(a)) return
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
        back.current?.to,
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
