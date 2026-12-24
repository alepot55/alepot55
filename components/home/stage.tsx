"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { flight } from "@/components/home/flight"

/** how long a work stays on the plate when nobody asks for another */
const STAY = 6500
/** a pointer that only passes over a row of the index asks for nothing */
const PASSING = 60
/** a tap this soon after the plate has turned by itself was meant for the work that was there */
const LATE = 450
/** a finger has moved sideways, and not up or down */
const SIDEWAYS = 9

/** the work on the plate, kept for a reader who comes back from its page */
let last = 0
/** a reader who has chosen once is not shown around again */
let chosen = false
/** the line reads the land once a visit, and not at each return to this page */
let read = false

/**
 * Which work is on the plate. By itself it goes once around the works, and a line in the index says how long each still has. A
 * pointer or the focus that passes over the index shows the works it passes and holds the round, which goes on from there
 * when it leaves. "Pause", a click, a key or a finger stop it for good. It waits while it is out of sight, and while
 * somebody reads the plate. components/home/flight.ts draws the figures.
 */
export function Stage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = stage.current!
    const hero = el.closest<HTMLElement>(".hero")!
    const all = <T extends HTMLElement>(s: string) => [...hero.querySelectorAll<T>(s)]
    const works = all("[data-plate]")
    const rows = all<HTMLAnchorElement>(".index a")
    const names = all<HTMLButtonElement>(".names [aria-pressed]")
    const lines = [all(".index .run"), all(".names .run")]
    const buttons = all("[data-press=play]")
    const plate = hero.querySelector<HTMLElement>(".plate")!
    const index = hero.querySelector<HTMLElement>(".index")!
    const tray = hero.querySelector<HTMLElement>(".names-row")!
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const figures = flight(el, works.map((w) => w.dataset.plate!))
    const n = works.length
    let at = 0

    const light = (i: number) => rows.forEach((r, k) => (k === i ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current")))
    const mark = (i: number) => {
      // on a small phone the names are one row, wider than the screen. Measured first, or the page is laid out twice
      const slides = tray.scrollWidth > tray.clientWidth + 1
      const left = slides ? names[i].offsetLeft - (tray.clientWidth - names[i].offsetWidth) / 2 : 0
      at = last = i
      works.forEach((w, k) => {
        w.toggleAttribute("data-on", k === i)
        // what is not on the plate is not there for a reader who listens either
        w.inert = k !== i
      })
      light(i)
      names.forEach((t, k) => t.setAttribute("aria-pressed", String(k === i)))
      if (slides) tray.scrollTo({ left, behavior: calm.matches ? "auto" : "smooth" })
    }
    const turn = (i: number, cut?: boolean) => {
      if (i === at && !cut) return
      mark(i)
      figures.show(i, cut)
    }

    // ---- once around, by itself ----
    let left = 0
    /** the line that fills, in the index and under the figure. None when there is nothing to wait for */
    let clock: Animation[] = []
    const holds = new Set<string>()
    /** when the plate last turned by itself, and what was on it */
    let turned = { time: -LATE, was: 0 }
    const playing = () => "playing" in hero.dataset
    const tick = () => clock.forEach((c) => (playing() && !holds.size ? c.play() : c.pause()))
    const clear = () => {
      clock.forEach((c) => c.cancel())
      clock = []
    }
    const wind = () => {
      clear()
      // it says how long, and nothing goes anywhere: with reduced motion too it fills
      // one of the two is hidden. A line that moves where nobody sees it would still keep the browser busy at every frame
      const seen = lines.filter((l) => l[at].getClientRects().length)
      clock = (seen.length ? seen : lines.slice(0, 1)).map((l) => l[at].animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: STAY, fill: "both" }))
      tick()
      clock[0].onfinish = () => {
        turned = { time: performance.now(), was: at }
        turn((at + 1) % n)
        if (--left) wind()
        else stop()
      }
    }
    const play = () => {
      hero.dataset.playing = ""
      delete hero.dataset.stopped
      left ||= n
      if (clock.length) tick()
      else wind()
    }
    /** the line stays where it is, and "Play" goes on from there */
    const pause = () => {
      delete hero.dataset.playing
      tick()
    }
    const stop = () => {
      delete hero.dataset.playing
      hero.dataset.stopped = ""
      left = 0
      clear()
    }
    const hold = (why: string, on: boolean) => {
      if (on === holds.has(why)) return
      if (on) holds.add(why)
      else holds.delete(why)
      tick()
    }
    const choose = (i: number) => {
      chosen = true
      stop()
      turn(i)
    }
    /** shown because a pointer or the focus is on its row. The round starts again from here when they go */
    const pass = (i: number) => {
      if (i === at) return
      turn(i)
      if (playing()) {
        left = n
        wind()
      } else stop()
    }
    const onPlay = () => {
      chosen = true
      if (playing()) pause()
      else play()
    }
    const seen = new IntersectionObserver(([e]) => hold("away", e.intersectionRatio < 0.4), { threshold: [0, 0.4, 0.8] })
    const onHidden = () => hold("hidden", document.hidden)

    // ---- the pointer and the keyboard ----
    let passing = 0
    /** the row under the pointer */
    let over = -1
    const rowOf = (e: Event) => rows.findIndex((r) => e.target instanceof Node && r.contains(e.target))
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      hold("index", true)
      figures.wake()
      const i = rowOf(e)
      // the time is of the row, and not of the last move in it: a hand that goes on moving waits no longer
      if (i === over) return
      over = i
      window.clearTimeout(passing)
      if (i >= 0 && i !== at) passing = window.setTimeout(pass, PASSING, i)
    }
    const onOut = () => {
      over = -1
      window.clearTimeout(passing)
      hold("index", false)
    }
    const onFocus = (e: FocusEvent) => {
      const el = e.target as Element
      const i = rowOf(e)
      // what is read with the keyboard must not leave
      const reads = e.type === "focusin" && el.matches(":focus-visible") && (i >= 0 || (plate.contains(el) && !el.matches("[data-press]")))
      hold("focus", reads)
      if (!reads || i < 0) return
      figures.wake()
      pass(i)
    }
    const onKey = (e: KeyboardEvent) => {
      const from = [rows, names].find((r) => r.includes(e.target as never))
      const here = from?.indexOf(e.target as never) ?? 0
      const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : by ? (here + by + n) % n : -1
      if (!from || to < 0 || e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      choose(to)
      from[to].focus({ preventScroll: true })
    }
    /** a link was pressed: "back" finds this work here, and nothing goes around */
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest("a")) return
      const i = rowOf(e)
      chosen = true
      stop()
      if (i < 0 || i === at) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return turn(i)
      // its page is on its way: the row says so, and the plate does not change under it
      last = i
      window.clearTimeout(passing)
      light(i)
    }
    /** a finger has no pointer to pass over a row: the first tap shows the work, the next one opens it */
    let pressed: Touch | null = null
    const onTouch = (e: TouchEvent) => {
      if (e.type === "touchstart") return void (pressed = e.touches.length === 1 ? e.touches[0] : null)
      const t = e.changedTouches[0]
      const i = rowOf(e)
      if (!pressed || i < 0 || i === at || Math.hypot(t.clientX - pressed.clientX, t.clientY - pressed.clientY) > 10) return
      e.preventDefault()
      choose(i)
    }

    // ---- a finger on the plate takes the figure along, and its words ----
    /** how far the words are from one work to another: the old ones are gone before the half, and the new ones come after it */
    const words = (to: number, p: number) => {
      hero.dataset.drag = ""
      works.forEach((w, k) => {
        const o = k === at ? 1 - p * 2.4 : k === to ? p * 2.4 - 1.4 : 0
        w.style.opacity = k === at || k === to ? String(Math.min(1, Math.max(0, o))) : ""
        w.style.visibility = o > 0 ? "visible" : k === at ? "hidden" : ""
      })
    }
    const loose = () => {
      delete hero.dataset.drag
      works.forEach((w) => w.removeAttribute("style"))
    }
    let down: { x: number; y: number; time: number; to: number | null } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !e.isPrimary || (e.target as Element).closest(".names")) return
      down = { x: e.clientX, y: e.clientY, time: e.timeStamp, to: null }
      hold("finger", true)
      if (performance.now() - turned.time > LATE) return
      // back to it at once, words too: what the finger opens is what the eye had chosen
      chosen = true
      stop()
      turned.time = -LATE
      hero.dataset.drag = ""
      turn(turned.was, true)
      void plate.offsetWidth
      delete hero.dataset.drag
    }
    const onDrag = (e: PointerEvent) => {
      if (!down || !e.isPrimary) return
      const [dx, dy] = [e.clientX - down.x, e.clientY - down.y]
      if (down.to === null && (Math.abs(dx) < SIDEWAYS || Math.abs(dx) < Math.abs(dy))) return
      const to = (at + (dx < 0 ? 1 : -1) + n) % n
      if (down.to === null) {
        chosen = true
        stop()
      }
      down.to = to
      const p = Math.min(1, Math.max(0, (Math.abs(dx) - SIDEWAYS) / (plate.clientWidth * 0.85)))
      if (figures.pull(to, p)) words(to, p)
    }
    const onUp = (e: PointerEvent) => {
      if (!down || !e.isPrimary) return
      const { x, time, to } = down
      down = null
      hold("finger", false)
      if (to === null) return
      const dx = Math.abs(e.clientX - x)
      const on = e.type === "pointerup" && dx > 24 && (dx > plate.clientWidth * 0.2 || dx / (e.timeStamp - time) > 0.25)
      loose()
      // with a figure under the finger it goes on from there. Without one the next comes as it does from a tap
      if (figures.drop(on)) return void (on && mark(to))
      if (on) turn(to)
    }

    const listen = <K extends keyof HTMLElementEventMap>(on: HTMLElement, types: K[], f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => {
      for (const t of types) on.addEventListener(t, f as EventListener, o)
      return () => types.forEach((t) => on.removeEventListener(t, f as EventListener, o))
    }
    const off = [
      listen(index, ["pointermove"], onMove),
      listen(index, ["pointerleave"], onOut),
      listen(index, ["touchstart", "touchend"], onTouch, { passive: false }),
      listen(tray, ["pointerdown"], figures.wake),
      listen(hero, ["focusin", "focusout"], onFocus),
      listen(hero, ["keydown"], onKey),
      listen(hero, ["click"], onClick),
      ...buttons.map((b) => listen(b, ["click"], onPlay)),
      listen(plate, ["pointerdown"], onDown),
      listen(plate, ["pointermove"], onDrag),
      listen(plate, ["pointerup", "pointercancel"], onUp),
      listen(plate, ["pointerenter", "pointerleave"], (e) => e.pointerType === "mouse" && hold("reading", e.type === "pointerenter")),
      ...names.map((t, i) => listen(t, ["click"], () => choose(i))),
    ]
    document.addEventListener("visibilitychange", onHidden)
    seen.observe(plate)
    onHidden()
    hero.toggleAttribute("data-read", read)
    read = true
    if (last) turn(last, true)
    else mark(0)
    if (!chosen && !last) play()
    else stop()

    return () => {
      clear()
      window.clearTimeout(passing)
      document.removeEventListener("visibilitychange", onHidden)
      seen.disconnect()
      off.forEach((f) => f())
      figures.end()
    }
  }, [])

  return (
    <div ref={stage} className="stage" aria-hidden="true">
      <canvas />
      <canvas />
      <canvas />
      {children}
    </div>
  )
}
