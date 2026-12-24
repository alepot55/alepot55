"use client"

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Press } from "@/components/figures/controls"
import { calm } from "@/lib/fade"
import { LAZY, base } from "@/lib/site"
import type { Eye, Room as Painted } from "./room-gl"

/** where a hand has brought the eye: which way it looks, how much higher or lower than the clip did, and how much closer, in metres */
type Place = [turn: number, tilt: number, near: number]
/** the whole room, from the dining table to the sofa. scripts/figures/room.py paints the still from here */
const START: Place = [-0.85, 0, 0]
/** past these the clip saw too little to paint. How far it turns is in the file */
const TILT = 0.12
const NEAR = 0.8
/** the width of the picture, as an angle: what is under a finger stays under it */
const WIDTH = 1.82

const KEYS: Record<string, Place> = {
  ArrowLeft: [-0.15, 0, 0],
  ArrowRight: [0.15, 0, 0],
  ArrowUp: [0, -0.04, 0],
  ArrowDown: [0, 0.04, 0],
  "+": [0, 0, 0.15],
  "=": [0, 0, 0.15],
  "-": [0, 0, -0.15],
}
/** in milliseconds: the first turn, there and back */
const SWAY = 2600
/** the eye comes up to the hand, a hand that lets go still counts, a turn of the wheel is over, a hand has stopped */
const LAG = 70
const FLING = 180
const PAUSE = 300
const STOPPED = 60
/** the width of the canvas in pixels, at the most and at the least: the cloud was fitted to pictures of 480 */
const WIDEST = 1000
const NARROWEST = 480
/** a frame that takes longer is slow, in milliseconds. After six in a row the canvas gets smaller */
const SLOW = 32

const between = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v))

/** the eye is where the camera of the clip was when it looked that way, or in front of it */
function eye(stops: Eye[], [turn, tilt, near]: Place): Eye {
  const i = between(stops.findIndex((s) => s.turn >= turn), 1, stops.length - 1)
  const [a, b] = [stops[i - 1], stops[i]]
  const part = between((turn - a.turn) / (b.turn - a.turn), 0, 1)
  const mid = (k: keyof Eye) => a[k] + (b[k] - a[k]) * part
  return { turn, tilt: mid("tilt") + tilt, x: mid("x") + Math.sin(turn) * near, y: mid("y"), z: mid("z") + Math.cos(turn) * near }
}

/**
 * The room of the clip as a cloud that can be turned. The file waits for a press. The still under the canvas is the view it opens
 * on: it is there before, without WebGL and on paper.
 */
export function Room() {
  const [state, setState] = useState<"still" | "coming" | "open" | "none">("still")
  const canvas = useRef<HTMLCanvasElement>(null)
  const room = useRef<Painted | null>(null)
  const now = useRef(START)
  const aim = useRef(START)
  const frame = useRef(0)
  const inSight = useRef(true)
  const fingers = useRef(new Map<number, { x: number; y: number; time: number }>())
  /** of the turn, in radians to a millisecond */
  const speed = useRef(0)
  /** the wheel is the page's until a hand has taken the room */
  const held = useRef(false)
  /** what the device has kept up with so far */
  const widest = useRef(WIDEST)

  const paint = useCallback(() => room.current?.paint(eye(room.current.stops, now.current)), [])

  /** as many pixels as the screen has, up to what the device can paint */
  const fit = useCallback(() => {
    const c = canvas.current
    if (!c?.clientWidth) return
    c.width = Math.min(widest.current, Math.round(c.clientWidth * devicePixelRatio))
    c.height = Math.round((c.width * c.clientHeight) / c.clientWidth)
    paint()
  }, [paint])

  /** the eye goes after the hand, and there are frames only while it is on its way */
  const go = useCallback(() => {
    if (frame.current || !inSight.current) return
    let last = performance.now()
    let slow = 0
    const step = (time: number) => {
      const took = Math.max(0, time - last)
      last = time
      slow = took > SLOW ? slow + 1 : 0
      if (slow > 5 && widest.current > NARROWEST) {
        slow = 0
        widest.current = Math.max(NARROWEST, widest.current * 0.75)
        fit()
      }
      const part = calm() ? 1 : 1 - Math.exp(-took / LAG)
      const left = aim.current.map((v, i) => v - now.current[i])
      const there = left.every((v) => Math.abs(v) < 5e-4)
      now.current = there ? aim.current : (now.current.map((v, i) => v + left[i] * part) as Place)
      paint()
      frame.current = there || !inSight.current ? 0 : requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }, [paint, fit])

  const move = useCallback(
    ([turn, tilt, near]: Place) => {
      const stops = room.current?.stops
      if (!stops) return
      const [t, u, n] = aim.current
      aim.current = [between(t + turn, stops[0].turn, stops[stops.length - 1].turn), between(u + tilt, -TILT, TILT), between(n + near, 0, NEAR)]
      go()
    },
    [go],
  )

  const load = async () => {
    setState("coming")
    try {
      const [{ open }, file] = await Promise.all([
        import("./room-gl"),
        fetch(`${base}/media/room.bin`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))),
      ])
      room.current = canvas.current && open(canvas.current, file)
      setState(room.current ? "open" : "none")
    } catch {
      setState("none")
    }
  }

  useEffect(() => {
    const c = canvas.current
    if (state !== "open" || !c) return
    c.focus({ preventScroll: true })
    // the hand that opened it is over it, and has it
    held.current = true
    // the press turns the room a little and brings it back, unless something else moves it first
    let mine = aim.current
    let swaying = 0
    const begun = performance.now()
    const sway = (time: number) => {
      const part = Math.min(1, Math.max(0, time - begun) / SWAY)
      if (aim.current !== mine) return
      move([START[0] + 0.3 * Math.sin(Math.PI * part) - aim.current[0], 0, 0])
      mine = aim.current
      if (part < 1) swaying = requestAnimationFrame(sway)
    }
    if (!calm()) swaying = requestAnimationFrame(sway)
    const size = new ResizeObserver(fit)
    const sight = new IntersectionObserver(([entry]) => {
      inSight.current = entry.isIntersecting
      if (entry.isIntersecting) go()
    })
    // the wheel goes back to the page where the room ends: at once on the way out, and on the way in when the hand has paused
    let took = -Infinity
    const wheel = (e: WheelEvent) => {
      const by = -e.deltaY / 1000
      const moves = between(aim.current[2] + by, 0, NEAR) !== aim.current[2]
      if (!held.current || (!moves && (by < 0 || e.timeStamp - took > PAUSE))) return
      took = e.timeStamp
      e.preventDefault()
      move([0, 0, by])
    }
    // two fingers are for the room, one that goes up or down is for the page
    const pinch = (e: TouchEvent) => {
      if (e.touches.length > 1 && e.cancelable) e.preventDefault()
    }
    const lost = () => setState("none")
    size.observe(c)
    sight.observe(c)
    c.addEventListener("wheel", wheel, { passive: false })
    c.addEventListener("touchstart", pinch, { passive: false })
    c.addEventListener("touchmove", pinch, { passive: false })
    c.addEventListener("webglcontextlost", lost)
    return () => {
      size.disconnect()
      sight.disconnect()
      cancelAnimationFrame(swaying)
      cancelAnimationFrame(frame.current)
      frame.current = 0
      c.removeEventListener("wheel", wheel)
      c.removeEventListener("touchstart", pinch)
      c.removeEventListener("touchmove", pinch)
      c.removeEventListener("webglcontextlost", lost)
    }
  }, [state, go, move, fit])

  useEffect(() => () => room.current?.free(), [])

  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    const f = fingers.current.get(e.pointerId)
    if (!f) return
    const scale = WIDTH / e.currentTarget.clientWidth
    const [dx, dy] = [(e.clientX - f.x) * scale, (e.clientY - f.y) * scale]
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const apart = Math.hypot(e.clientX - other.x, e.clientY - other.y) - Math.hypot(f.x - other.x, f.y - other.y)
      // each of the two fingers brings half of the way
      move([-dx / 2, -dy / 2, apart * scale])
    } else {
      // one finger that goes up or down is the page's, so it only turns
      move([-dx, e.pointerType === "mouse" ? -dy : 0, 0])
      speed.current = 0.6 * speed.current - (0.4 * dx) / Math.max(1, e.timeStamp - f.time)
    }
    Object.assign(f, { x: e.clientX, y: e.clientY, time: e.timeStamp })
  }
  const release = (e: PointerEvent<HTMLCanvasElement>) => {
    const f = fingers.current.get(e.pointerId)
    fingers.current.delete(e.pointerId)
    // a hand that has stopped before it lets go leaves the room where it is
    if (f && !fingers.current.size && e.timeStamp - f.time < STOPPED && !calm()) move([speed.current * FLING, 0, 0])
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === "Home") back()
    else if (KEYS[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) move(KEYS[e.key])
    else return
    e.preventDefault()
  }
  const back = () => {
    aim.current = now.current = START
    paint()
  }

  const open = state === "open"
  return (
    <div>
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.room-hand{display:none!important}</style>" }} />
      <div className="bleed relative md:max-w-[max(20rem,calc((100svh-12rem)*1.77))]">
        <img
          src={`${base}/media/room.webp`}
          alt="The living room of the clip, painted from the second map: the dining table and the bookcase at the left, a pillar, the corridor, and the sofa at the right"
          width={1280}
          height={724}
          {...LAZY}
          className="block aspect-[1280/724] w-full bg-field"
        />
        <canvas
          ref={canvas}
          tabIndex={open ? 0 : -1}
          hidden={!open}
          role="application"
          aria-label="The living room in three dimensions. The arrow keys turn it, plus and minus come closer and go back, Home returns to the start."
          onPointerDown={(e) => {
            held.current = true
            speed.current = 0
            fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, time: e.timeStamp })
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={(e) => fingers.current.delete(e.pointerId)}
          onPointerLeave={() => (held.current = false)}
          onKeyDown={key}
          className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing print:hidden"
        />
        {(state === "still" || state === "coming") && (
          <button
            type="button"
            aria-disabled={state === "coming"}
            onClick={() => state === "still" && void load()}
            className="room-hand control group absolute inset-0 flex items-end p-4 text-left sm:p-6 print:hidden"
          >
            <span aria-live="polite" className="flex h-12 items-center bg-paper px-5 text-ink transition-colors group-hover:bg-out group-hover:text-paper">
              {state === "coming" ? "Opening the room" : "Turn the room"}
            </span>
          </button>
        )}
      </div>
      <div className="room-hand mt-3 flex min-h-12 items-center justify-between gap-6 sm:min-h-11 print:hidden">
        <p className="narrow text-note text-mute">
          {state === "none" ? (
            "It did not open here. This is a picture of it."
          ) : (
            <>
              Drag to turn. <span className="[@media(pointer:fine)]:hidden">Two fingers come closer.</span>
              <span className="[@media(pointer:coarse)]:hidden">The wheel comes closer.</span>
            </>
          )}
        </p>
        {open && (
          <Press onClick={back} className="shrink-0 max-sm:flex-none">
            Back to the start
          </Press>
        )}
      </div>
    </div>
  )
}
