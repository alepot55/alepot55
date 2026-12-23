"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"
import { flight } from "@/lib/flight"

/** how long a work stays on the plate when nobody asks for another */
const STAY = 6500
/** a pointer that only passes over a row of the index asks for nothing */
const PASSING = 70
/** a finger has moved sideways, and not up or down */
const SIDEWAYS = 9

/** the work on the plate, kept for a reader who comes back from its page */
let last = 0
/** a reader who has chosen once is not shown around again */
let chosen = false

/**
 * Which work is on the plate. By itself it goes once around the six, and a line in the index says how long each still has. The
 * pointer, the keyboard and a finger choose one, and then nothing moves again until "Play". It waits while it is out of
 * sight, and while a pointer rests on the plate to read it. lib/flight.ts draws the figures.
 */
export function Stage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = stage.current!
    const hero = el.closest<HTMLElement>(".hero")!
    const all = <T extends HTMLElement>(s: string) => [...hero.querySelectorAll<T>(s)]
    const works = all("[data-plate]")
    const rows = all<HTMLAnchorElement>(".index a")
    const ticks = all<HTMLButtonElement>(".ticks [aria-pressed]")
    const bars = [all(".index .run"), all(".ticks .run")]
    const buttons = all("[data-press=play]")
    const plate = hero.querySelector<HTMLElement>(".plate")!
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const figures = flight(el, works.map((w) => w.dataset.plate!))
    const n = works.length
    let at = 0

    const mark = (i: number) => {
      at = last = i
      works.forEach((w, k) => w.toggleAttribute("data-on", k === i))
      rows.forEach((r, k) => (k === i ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current")))
      ticks.forEach((t, k) => t.setAttribute("aria-pressed", String(k === i)))
    }
    const turn = (i: number, cut?: boolean) => {
      if (i === at && !cut) return
      mark(i)
      figures.show(i, cut)
    }

    // ---- once around, by itself ----
    let left = 0
    let clock: Animation[] = []
    const holds = new Set<string>()
    const wind = () => {
      clock.forEach((c) => c.cancel())
      // the line grows, or with reduced motion comes out of the paper where it is
      const steps = calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "scaleX(0)" }, { transform: "none" }]
      clock = bars.map((b) => b[at].animate(steps, { duration: STAY, fill: "both" }))
      if (holds.size) clock.forEach((c) => c.pause())
      clock[0].onfinish = () => {
        turn((at + 1) % n)
        if (--left) wind()
        else stop()
      }
    }
    const play = () => {
      left = n
      hero.dataset.playing = ""
      wind()
    }
    const stop = () => {
      delete hero.dataset.playing
      clock.forEach((c) => c.cancel())
      clock = []
    }
    const hold = (why: string, on: boolean) => {
      if (on) holds.add(why)
      else holds.delete(why)
      clock.forEach((c) => (holds.size ? c.pause() : c.playState === "paused" && c.play()))
    }
    const choose = (i: number) => {
      chosen = true
      stop()
      turn(i)
    }
    const onPlay = () => {
      if ("playing" in hero.dataset) {
        chosen = true
        stop()
      } else play()
    }
    const seen = new IntersectionObserver(([e]) => hold("away", e.intersectionRatio < 0.4), { threshold: [0, 0.4, 0.8] })
    const onHidden = () => hold("hidden", document.hidden)

    // ---- the pointer and the keyboard, on the index ----
    let passing = 0
    const rowOf = (e: Event) => rows.findIndex((r) => e.target instanceof Node && r.contains(e.target))
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const i = rowOf(e)
      window.clearTimeout(passing)
      if (i >= 0 && (i !== at || "playing" in hero.dataset)) passing = window.setTimeout(choose, PASSING, i)
    }
    const onOut = () => window.clearTimeout(passing)
    const onFocus = (e: FocusEvent) => {
      const i = rowOf(e)
      if (i >= 0 && rows[i].matches(":focus-visible")) choose(i)
      // what is read with the keyboard must not leave
      else if (plate.contains(e.target as Node) && (e.target as Element).matches(":focus-visible")) stop()
    }
    const onKey = (e: KeyboardEvent) => {
      const from = e.target instanceof Element ? [rows, ticks].find((r) => r.includes(e.target as never)) : null
      const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : by ? (at + by + n) % n : -1
      if (!from || to < 0 || e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      choose(to)
      from[to].focus()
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

    // ---- a finger on the plate takes the figure along ----
    let down: { x: number; y: number; time: number; to: number | null } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !e.isPrimary || (e.target as Element).closest("button")) return
      down = { x: e.clientX, y: e.clientY, time: e.timeStamp, to: null }
      hold("finger", true)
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
      figures.pull(to, (Math.abs(dx) - SIDEWAYS) / (plate.clientWidth * 0.85))
    }
    const onUp = (e: PointerEvent) => {
      if (!down || !e.isPrimary) return
      const { x, time, to } = down
      down = null
      hold("finger", false)
      if (to === null) return
      const dx = Math.abs(e.clientX - x)
      const on = e.type === "pointerup" && dx > 24 && (dx > plate.clientWidth * 0.2 || dx / (e.timeStamp - time) > 0.25)
      // with a flight under the finger it goes on from there. Without one the next figure comes as it does from a tap
      if (figures.drop(on)) return void (on && mark(to))
      if (on) turn(to)
    }

    const listen = <K extends keyof HTMLElementEventMap>(on: HTMLElement, types: K[], f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => {
      for (const t of types) on.addEventListener(t, f as EventListener, o)
      return () => types.forEach((t) => on.removeEventListener(t, f as EventListener, o))
    }
    const index = hero.querySelector<HTMLElement>(".index")!
    const off = [
      listen(index, ["pointermove"], onMove),
      listen(index, ["pointerleave"], onOut),
      listen(index, ["touchstart", "touchend"], onTouch, { passive: false }),
      listen(hero, ["focusin"], onFocus),
      listen(hero, ["keydown"], onKey),
      ...buttons.map((b) => listen(b, ["click"], onPlay)),
      listen(plate, ["pointerdown"], onDown),
      listen(plate, ["pointermove"], onDrag),
      listen(plate, ["pointerup", "pointercancel"], onUp),
      listen(plate, ["pointerenter", "pointerleave"], (e) => e.pointerType === "mouse" && hold("reading", e.type === "pointerenter")),
      ...ticks.map((t, i) => listen(t, ["click"], () => choose(i))),
    ]
    document.addEventListener("visibilitychange", onHidden)
    seen.observe(plate)
    onHidden()
    if (last) turn(last, true)
    if (!chosen && !last) play()

    return () => {
      stop()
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
