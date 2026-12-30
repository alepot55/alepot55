"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { calm, turn } from "@/lib/fade"
import { isNextEntry, pageOfRequest, prefetch } from "@/lib/next-internals"
import { base, GOING } from "@/lib/site"

/** a page that is here is built in a few frames. If it takes longer than this the old one is let go */
const PATIENCE = 350
/** a page that has not come after this is left to the browser, which says what is wrong */
const LOST = 10_000
/** two screens and a half can be followed with the eye */
const NEAR = 2.5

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
const seen = (el: Element) => inView(el) && getComputedStyle(el).visibility === "visible"
const linkOf = (e: Event) => {
  const a = e.target instanceof Element && e.target.closest<HTMLAnchorElement>("a[href]:not([role])")
  return a && !a.target && a.origin === location.origin && a.pathname.startsWith(`${base}/`) && a.pathname.endsWith("/") ? a : null
}

/** the index lies over the page. It is let go in the same change that brings the place chosen in it */
const index = () => document.querySelector<HTMLDialogElement>("dialog[open]")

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

// ---- the pages that have come ----

/** the browser forgets what it has loaded after 250 files, so it is written down here */
const come = new Set<string>()
let onCome: (() => void) | null = null
function listen() {
  const loads = new PerformanceObserver((list) => {
    for (const { name } of list.getEntries()) {
      const page = pageOfRequest(name)
      if (page) come.add(page)
    }
    onCome?.()
  })
  loads.observe({ type: "resource", buffered: true })
  return () => loads.disconnect()
}

// ---- the figure that goes from one page to the other ----

/**
 * The figure of a work, if it is in sight: the picture in it that another page has too, or the whole of it. `within` is what was
 * pressed, when the page shows the work twice. The plate has its figures beside its words.
 */
function figureOf(work: string, within?: Element | null): HTMLElement | undefined {
  const all = within ? [within.matches("[data-plate]") ? within.parentElement! : within] : [...document.querySelectorAll(`[data-work="${work}"]`)]
  const parts = (name: string) => all.flatMap((w) => [...w.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)])
  // a page shows other works too, at its end. And a map that a line is still reading would be whole at once
  return [...parts("picture"), ...parts("figure")].find((f) => f.closest<HTMLElement>("[data-work]")?.dataset.work === work && seen(f) && !f.getAnimations({ subtree: true }).some((a) => a instanceof CSSAnimation && a.animationName === "read-land"))
}

/**
 * The same picture in the two pages has the same shape. Anything else would be stretched on its way, so it fades with the words. A figure
 * with words in it has to be as wide, too, or they would change size in one frame.
 */
const alike = (a: DOMRect, b: DOMRect, picture: boolean) => Math.abs((a.width * b.height) / (a.height * b.width) - 1) < 0.03 && (picture || Math.abs(a.width - b.width) < 2)

/** Words that stand over a figure. It goes with the paper around it, which would hide them, so each has a name of its own, above it. */
function lift(page: "old" | "new") {
  const words = [...document.querySelectorAll<HTMLElement>("[data-over]")].filter(seen)
  // never the same name in the two pages, or the words would travel
  words.forEach((w, i) => (w.style.viewTransitionName = `over-${page}-${i}`))
  return () => words.forEach((w) => (w.style.viewTransitionName = ""))
}

/**
 * Going from one place to another, of the page or of the site. A press answers at once, also when the page is still on its
 * way: what was pressed stays pressed, and after a moment a line under the bar says that something is coming. Then the figure that
 * both pages show goes to its new place, and everything else fades. With reduced motion all of it fades. Going back returns
 * to the exact place. Without the View Transitions API the new page takes the place of the old one in one frame.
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
    const from = last.current
    last.current = pathname
    written.current = window.history.state
    // Next has it from the document, and will not ask for it
    come.add(location.pathname)
    delete document.documentElement.dataset.wait
    if (back.current) window.scrollTo({ top: back.current.y, behavior: "instant" })
    if (from !== pathname) {
      document.documentElement.dataset.moved = ""
      // the keyboard goes on from the new page, or from the link it had left by
      const next = back.current
        ? [...document.querySelectorAll<HTMLElement>(`main a[href="${base}${from}"]:not([tabindex])`)].find(inView)
        : document.getElementById(location.hash.slice(1) || "main")
      if (next && !back.current) next.tabIndex = -1
      next?.focus({ preventScroll: true })
    }
    back.current = null
    arrived.current?.()
    arrived.current = null
  }, [pathname])

  useEffect(listen, [])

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
    // Link fetches what is in view. This is for the others
    const onReach = (e: Event) => {
      const a = linkOf(e)
      if (a && a.pathname !== location.pathname) prefetch(router, strip(a.pathname))
    }
    // a picture that comes late fades in over its empty place
    const onLoad = (e: Event) => {
      if (e.target instanceof HTMLImageElement && e.target.loading === "lazy") e.target.dataset.late = ""
    }
    window.addEventListener("pointerover", onReach, { passive: true })
    window.addEventListener("focusin", onReach)
    window.addEventListener("load", onLoad, true)
    return () => {
      window.removeEventListener("pointerover", onReach)
      window.removeEventListener("focusin", onReach)
      window.removeEventListener("load", onLoad, true)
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
    nav()?.addEventListener("navigate", onNavigate)
    return () => nav()?.removeEventListener("navigate", onNavigate)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    let replayed = false
    /** a move that has not started yet: a newer one takes its place */
    let next: symbol | null = null
    /** the move that waits for its page, with the old one held on the screen */
    let held: symbol | null = null
    let lost = 0
    /** what was pressed, while its page comes */
    let pressed: Element | null = null

    const stop = () => {
      next = held = null
      onCome = null
      window.clearTimeout(lost)
      pressed?.removeAttribute("data-going")
      pressed = null
      delete root.dataset.wait
    }

    const go = (to: string, within: Element | null, move: () => void, opener?: string) => {
      try {
        sessionStorage.setItem(GOING, base + to)
      } catch {
        /* no storage: if the page does not come there is a link to it */
      }
      const from = last.current
      // the work both pages show: the one opened, or on the way back the one it was opened from
      const work = to === "/" || (from !== "/" && opener === from) ? from : to
      stop()
      const mine = (next = Symbol())
      // the index lies over the page, and a figure with a name of its own would come out of it
      let figure = calm() || index() ? undefined : figureOf(work, within)
      const was = figure?.getBoundingClientRect()
      let lay = () => {}
      const unname = () => {
        if (figure) figure.style.viewTransitionName = ""
        lay()
        delete root.dataset.figure
      }
      turn(async () => {
        if (next !== mine) return
        next = null
        held = mine
        const commit = new Promise<void>((resolve) => (arrived.current = resolve))
        move()
        await Promise.race([commit, new Promise((r) => setTimeout(r, PATIENCE))])
        // it was called off, or a newer one has begun, and the names are of that one
        if (held !== mine) return
        held = null
        unname()
        if (last.current !== to) {
          root.dataset.wait = ""
          return false
        }
        const other = was && figureOf(work)
        if (!other || other.dataset.part !== figure!.dataset.part || !alike(was, other.getBoundingClientRect(), other.dataset.part === "picture")) return
        figure = other
        figure.style.viewTransitionName = "figure"
        lay = lift("new")
        root.dataset.figure = ""
      }, () => {
        unname()
        delete root.dataset.bar
      })
      if (figure) {
        figure.style.viewTransitionName = "figure"
        lay = lift("old")
      }
      root.dataset.bar = from === "/" || to === "/" ? "home" : ""
    }

    const jump = (a: HTMLAnchorElement) => {
      const target = a.hash ? document.getElementById(decodeURIComponent(a.hash.slice(1))) : root
      if (!target) return false
      stop()
      const top = target.getBoundingClientRect().top
      const move = () => {
        index()?.close()
        if (a.hash) location.assign(a.hash)
        else {
          router.push(strip(a.pathname), { scroll: false })
          window.scrollTo(0, 0)
        }
      }
      // Near, it glides. Far, the way there would be a blur of half the site: the page fades to the place while the bar stays,
      // and its mark goes from one section to the other. The glide is set for one move: in the stylesheet it would
      // replay the whole page after every "back"
      if (!calm() && !index() && Math.abs(top) < NEAR * window.innerHeight) {
        root.style.scrollBehavior = "smooth"
        move()
        window.setTimeout(() => (root.style.scrollBehavior = ""), 300)
      } else
        turn(() => {
          move()
          // it is there already, and not on its way in
          document.querySelectorAll("[data-armed]").forEach((f) => inView(f) && f.removeAttribute("data-armed"))
        })
      return true
    }

    // on the way down, before Link sees the click: Link leaves a prevented click alone
    const onClick = (e: MouseEvent) => {
      const a = linkOf(e)
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if (a.pathname === location.pathname) {
        if (jump(a)) e.preventDefault()
        return
      }
      e.preventDefault()
      const to = strip(a.pathname)
      const card = a.closest(`[data-work="${to}"]`)
      const open = () =>
        go(to, card, () => {
          index()?.close()
          leave(to)
          back.current = null
          router.push(to + a.hash)
        })
      stop()
      if (come.has(a.pathname)) return open()
      pressed = card ?? a
      pressed.setAttribute("data-going", "")
      root.dataset.wait = ""
      onCome = () => come.has(a.pathname) && open()
      lost = window.setTimeout(open, LOST)
      prefetch(router, to)
    }

    // back and forward: held until the picture of the old page is taken, then given to Next
    const onPopState = (e: PopStateEvent) => {
      if (replayed) return
      stop()
      const to = strip(location.pathname)
      if (e.hasUAVisualTransition || !isNextEntry(e.state) || to === last.current) return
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
      stop()
      window.removeEventListener("click", onClick, true)
      window.removeEventListener("popstate", onPopState, true)
    }
  }, [router])

  return null
}
