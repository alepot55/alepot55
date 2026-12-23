"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { landed, scene, trials, type Cell, type Shape, type Tone } from "@/lib/list-figures"
import { base } from "@/lib/site"

/** columns and rows of squares the picture of the room is read in, before the picture itself */
const MOSAIC = [44, 25] as const
/** squares in the crowd: as many as the cells of Viterbo that hold usable land */
const CROWD = 1000
/** in flight a pixel of the canvas is larger: nobody sees the edge of a square that moves, and a phone keeps its 60 frames */
const FLIGHT_DPR = 1.5
const FLIGHT = 620
const SPREAD = 260

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** the cells of a map file, a path of `Mx yhWv1h-Wz` for each part */
async function map(name: string, layers: { id: string; tone: Tone; still?: boolean }[], gap: number): Promise<Shape> {
  const text = await (await fetch(`${base}/figures/${name}.svg`)).text()
  const [, w, h] = text.match(/viewBox="0 0 (\d+) (\d+)"/)!
  return {
    box: [+w, +h],
    gap,
    layers: layers.map(({ id, tone, still }) => {
      const d = text.match(new RegExp(`id="${id}" d="([^"]+)"`))![1]
      const cells: Cell[] = []
      for (const m of d.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)/g)) {
        // what moves moves one cell at a time
        if (still && !gap) cells.push([+m[1], +m[2], +m[3], +m[4]])
        else for (let x = 0; x < +m[3]; x++) for (let y = 0; y < +m[4]; y++) cells.push([+m[1] + x, +m[2] + y, 1, 1])
      }
      return { tone, still, cells }
    }),
  }
}

type Paint = Record<Tone, string>

/** the colours of the page as they are now, by day or at night */
function paint(el: Element): Paint {
  const css = getComputedStyle(el)
  const c = document.createElement("canvas").getContext("2d")!
  const read = (name: string) => {
    c.fillStyle = css.getPropertyValue(`--${name}`).trim()
    return c.fillStyle as string
  }
  return {
    ink: read("ink-area"),
    line: read("line-area"),
    field: read("field"),
    out: read("out"),
    out1: read("out-1"),
    out2: read("out-2"),
    out4: read("out-4"),
  }
}

/** squares on the screen, and what they are painted with */
interface Crowd {
  n: number
  /** x, y, w, h of each, one after the other */
  at: Float32Array
  tone: string[]
}

interface Slot {
  x: number
  y: number
  w: number
  h: number
}

/** a figure ready for the screen: its crowd, and how to draw it at rest */
interface Placed {
  crowd: Crowd
  /** the part that does not move, drawn once */
  ground: HTMLCanvasElement | null
  slot: Slot
  rest(c: CanvasRenderingContext2D): void
}

/** a cell in device pixels, on whole ones, so that nothing is blurred and neighbours touch */
function snap(cell: Cell, s: Slot, unit: number, gap: number): Cell {
  const x = Math.round(s.x + cell[0] * unit)
  const y = Math.round(s.y + cell[1] * unit)
  return [x, y, Math.max(1, Math.round(s.x + (cell[0] + cell[2]) * unit) - x - gap), Math.max(1, Math.round(s.y + (cell[1] + cell[3]) * unit) - y - gap)]
}

/** big cells are cut in tiles, until there are about as many squares as in the map */
function crowd(cells: { cell: Cell; tone: string }[]): Crowd {
  const area = cells.reduce((s, { cell }) => s + cell[2] * cell[3], 0)
  const at: number[] = []
  const tone: string[] = []
  for (const { cell: [x, y, w, h], tone: t } of cells) {
    const n = cells.length >= CROWD ? 1 : Math.max(1, (CROWD * w * h) / area)
    const cols = Math.max(1, Math.round(Math.sqrt((n * w) / h)))
    const rows = Math.max(1, Math.round(n / cols))
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        at.push(x + (i * w) / cols, y + (j * h) / rows, w / cols, h / rows)
        tone.push(t)
      }
  }
  return { n: tone.length, at: Float32Array.from(at), tone }
}

/** left to right and top to bottom, so that squares that are near go to places that are near */
function sorted(c: Crowd): Crowd {
  const order = Array.from({ length: c.n }, (_, i) => i).sort((a, b) => c.at[a * 4] + c.at[a * 4 + 1] * 0.6 - c.at[b * 4] - c.at[b * 4 + 1] * 0.6)
  const at = new Float32Array(c.n * 4)
  order.forEach((from, i) => at.set(c.at.subarray(from * 4, from * 4 + 4), i * 4))
  return { n: c.n, at, tone: order.map((i) => c.tone[i]) }
}

/**
 * The figures behind the list. One crowd of squares makes all of them: for each line it goes from the
 * figure before to the next, and then it is still. The places are boxes in the page (`data-slot`), so the
 * stylesheet decides where each figure stands and how large it is. The list says which line is in focus.
 */
export function Stage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stage.current!
    const [canvas, air] = el.querySelectorAll("canvas")
    const c = canvas.getContext("2d")
    const f = air.getContext("2d")
    const list = el.closest<HTMLElement>(".list")!
    const lines = [...list.querySelectorAll<HTMLElement>("[data-line]")]
    const slots = lines.map((l) => el.querySelector<HTMLElement>(`[data-slot="${l.dataset.line}"]`)!)
    const roomAt = lines.findIndex((l) => l.dataset.line === "slam-gaussian-splatting")
    if (!c || !f) return

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 560px)")
    let dpr = 1
    let colours = paint(el)
    let gone = false

    // ---- the figures ----
    let maps: Promise<void> | null = null
    let province: Shape | null = null
    let italy: Shape | null = null
    let room: HTMLImageElement | null = null
    let mosaic: string[] | null = null
    const placed = new Map<number, Placed>()

    const load = () =>
      (maps ??= Promise.all([
        map("province", [{ id: "base", tone: "field", still: true }, ...(["out1", "out2", "out", "out4"] as const).map((tone, i) => ({ id: `kept${i + 1}`, tone }))], 0),
        map("italy", [{ id: "off", tone: "line", still: true }, { id: "on", tone: "out" }], 1),
      ]).then(([a, b]) => {
        province = a
        italy = b
      }))
    const loadRoom = () => {
      if (room) return
      room = new Image()
      room.src = `${base}/media/splatslam.webp`
      room.decode().then(
        () => {
          const small = document.createElement("canvas")
          ;[small.width, small.height] = MOSAIC
          const s = small.getContext("2d", { willReadFrequently: true })!
          s.imageSmoothingQuality = "high"
          s.drawImage(room!, 0, 0, ...MOSAIC)
          const px = s.getImageData(0, 0, ...MOSAIC).data
          mosaic = Array.from({ length: MOSAIC[0] * MOSAIC[1] }, (_, i) => `rgb(${px[i * 4]} ${px[i * 4 + 1]} ${px[i * 4 + 2]})`)
          placed.delete(roomAt)
          if (at === roomAt && live) go(roomAt, true)
        },
        () => {},
      )
    }

    const slot = (i: number): Slot => ({ x: slots[i].offsetLeft * dpr, y: slots[i].offsetTop * dpr, w: slots[i].offsetWidth * dpr, h: slots[i].offsetHeight * dpr })

    const place = (i: number): Placed => {
      const was = placed.get(i)
      if (was) return was
      const s = slot(i)
      const id = lines[i].dataset.line
      let p: Placed
      if (id === "slam-gaussian-splatting") {
        const [cols, rows] = MOSAIC
        const cells = Array.from({ length: cols * rows }, (_, k) => ({
          cell: snap([k % cols, Math.floor(k / cols), 1, 1], s, s.w / cols, 0),
          tone: mosaic?.[k] ?? colours.field,
        }))
        p = {
          crowd: sorted(crowd(cells)),
          ground: null,
          slot: s,
          rest: (c) => {
            for (const { cell, tone } of cells) {
              c.fillStyle = tone
              c.fillRect(...cell)
            }
            if (mosaic) c.drawImage(room!, s.x, s.y, s.w, s.h)
          },
        }
      } else {
        const tall = s.h > s.w
        const shape =
          id === "pvsite" ? province! : id === "energy-forecast" ? italy! : id === "perivallon-thesis" ? scene() : id === "agentrial" ? trials(tall) : landed(tall)
        let unit = s.w / shape.box[0]
        // where the paper shows between cells they are all the same size
        if (shape.gap && shape.box[0] < 90) unit = Math.max(1, Math.floor(unit))
        // and the names on the figure follow it
        slots[i].style.setProperty("--fit", String((unit * shape.box[0]) / s.w))
        const gap = shape.gap ? Math.max(1, Math.round(shape.gap * dpr)) : 0
        const layers = shape.layers.map((l) => ({ tone: colours[l.tone], still: l.still, cells: l.cells.map((cell) => snap(cell, s, unit, l.still && !shape.gap ? 0 : gap)) }))
        const moving = layers.filter((l) => !l.still)
        const fixed = layers.filter((l) => l.still)
        let ground: HTMLCanvasElement | null = null
        if (fixed.length) {
          ground = document.createElement("canvas")
          ground.width = Math.ceil(s.w)
          ground.height = Math.ceil(s.h)
          const g = ground.getContext("2d")!
          g.translate(-Math.round(s.x), -Math.round(s.y))
          for (const l of fixed) {
            g.fillStyle = l.tone
            for (const cell of l.cells) g.fillRect(...cell)
          }
        }
        p = {
          crowd: sorted(crowd(moving.flatMap((l) => l.cells.map((cell) => ({ cell, tone: l.tone }))))),
          ground,
          slot: { ...s, x: Math.round(s.x), y: Math.round(s.y) },
          rest: (c) => {
            if (ground) c.drawImage(ground, Math.round(s.x), Math.round(s.y))
            for (const l of moving) {
              c.fillStyle = l.tone
              for (const cell of l.cells) c.fillRect(...cell)
            }
          },
        }
      }
      placed.set(i, p)
      return p
    }

    // ---- the flight ----
    /** the line in focus, and whether the canvas has taken the place of the first map */
    let at = 0
    let live = false
    let frame = 0
    let now: Crowd | null = null
    let shown = 0

    /** where the province of Viterbo is in Italy: 11.45 east and 42.85 north, in cells of italy.svg */
    const spot = (s: Slot): Slot => {
      const unit = Math.max(1, Math.floor(s.w / italy!.box[0]))
      return { x: s.x + 28.8 * unit, y: s.y + 33.9 * unit, w: 6.35 * unit, h: 5.6 * unit }
    }

    const settle = (i: number) => {
      const p = place(i)
      c.clearRect(0, 0, canvas.width, canvas.height)
      p.rest(c)
      canvas.style.visibility = ""
      air.style.visibility = "hidden"
      now = p.crowd
      shown = i
      el.dataset.at = lines[i].dataset.line
    }

    const fly = (i: number) => {
      cancelAnimationFrame(frame)
      const to = place(i)
      const before = place(shown)
      const from = now ?? before.crowd
      const n = Math.max(from.n, to.crowd.n)
      const pair = { from: new Float32Array(n * 4), to: new Float32Array(n * 4), delay: new Float32Array(n) }
      const tones: [string, string][] = []
      for (let k = 0; k < n; k++) {
        const a = Math.floor((k * from.n) / n)
        const b = Math.floor((k * to.crowd.n) / n)
        pair.from.set(from.at.subarray(a * 4, a * 4 + 4), k * 4)
        pair.to.set(to.crowd.at.subarray(b * 4, b * 4 + 4), k * 4)
        tones.push([from.tone[a], to.crowd.tone[b]])
        pair.delay[k] = (k / n) * SPREAD
      }
      const flying: Crowd = { n, at: Float32Array.from(pair.from), tone: tones.map((t) => t[0]) }
      now = flying
      // between the province and the country the ground is a map too: one is a small part of the other
      const ids = [lines[shown].dataset.line, lines[i].dataset.line]
      const zoom = italy && ids.includes("pvsite") && ids.includes("energy-forecast")
      const start = performance.now()
      delete el.dataset.at
      const step = (time: number) => {
        const t = Math.max(0, time - start)
        const all = Math.min(1, t / (FLIGHT + SPREAD))
        f.clearRect(0, 0, canvas.width, canvas.height)
        const ground = (p: Placed, k: number) => {
          if (!p.ground || k <= 0) return
          let s = p.slot
          if (zoom && p === (ids[0] === "pvsite" ? before : to)) {
            const other = spot((ids[0] === "pvsite" ? to : before).slot)
            const e = ease(1 - k)
            const w = s.w * (other.w / s.w) ** e
            // the zoom keeps a constant speed for the eye, and the place moves with the size
            const q = (s.w - w) / (s.w - other.w)
            s = { x: s.x + (other.x - s.x) * q, y: s.y + (other.y - s.y) * q, w, h: (w * s.h) / s.w }
            f.globalAlpha = Math.min(1, k * 4)
          } else f.globalAlpha = k
          f.drawImage(p.ground, s.x, s.y, s.w, s.h)
          f.globalAlpha = 1
        }
        ground(before, zoom ? 1 - all : 1 - all * 2.5)
        ground(to, zoom ? all : all * 2.5 - 1.5)
        let last = ""
        for (let k = 0; k < n; k++) {
          const local = Math.min(1, Math.max(0, (t - pair.delay[k]) / FLIGHT))
          const e = ease(local)
          const o = k * 4
          for (let j = 0; j < 4; j++) flying.at[o + j] = pair.from[o + j] + (pair.to[o + j] - pair.from[o + j]) * e
          const tone = tones[k][local > 0.5 ? 1 : 0]
          flying.tone[k] = tone
          if (tone !== last) f.fillStyle = last = tone
          f.fillRect(flying.at[o], flying.at[o + 1], flying.at[o + 2], flying.at[o + 3])
        }
        canvas.style.visibility = "hidden"
        air.style.visibility = ""
        if (all < 1) frame = requestAnimationFrame(step)
        else settle(i)
      }
      frame = requestAnimationFrame(step)
    }

    const go = (i: number, again?: boolean) => {
      if (i === at && !again) return
      at = i
      lines.forEach((l, k) => l.toggleAttribute("data-on", k === i))
      if (i >= roomAt - 1) loadRoom()
      load().then(
        () => {
          if (gone || at !== i) return
          if (!live) {
            settle(shown)
            live = true
            el.dataset.live = ""
          }
          if (calm.matches || document.hidden) {
            cancelAnimationFrame(frame)
            settle(i)
          } else fly(i)
        },
        () => {},
      )
    }

    // ---- which line is in focus ----
    let tops: number[] = []
    let range = [0, 1]
    let scrolled = -1
    const measure = () => {
      const y = window.scrollY
      tops = lines.map((l) => l.getBoundingClientRect().top + y)
      const box = list.getBoundingClientRect()
      range = [box.top + y - 56, box.height - el.offsetHeight]
    }
    const read = () => {
      const y = window.scrollY
      if (wide.matches) return Math.max(0, Math.min(lines.length - 1, Math.floor(((y - range[0]) / range[1]) * lines.length)))
      const edge = y + window.innerHeight * 0.6
      let i = 0
      while (i + 1 < tops.length && tops[i + 1] < edge) i++
      return i
    }
    let asked = 0
    const onScroll = () => {
      asked ||= requestAnimationFrame(() => {
        asked = 0
        const i = read()
        // on a wide screen the pointer has the last word until the page moves on to another line
        if (i !== scrolled) {
          scrolled = i
          go(i)
        }
      })
    }

    const size = () => {
      dpr = Math.min(3, window.devicePixelRatio || 1)
      const [w, h] = [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)]
      // on paper there is no stage
      if (!w || !h) return
      measure()
      if (w === canvas.width && h === canvas.height) return
      canvas.width = w
      canvas.height = h
      const k = Math.min(1, FLIGHT_DPR / dpr)
      air.width = Math.round(w * k)
      air.height = Math.round(h * k)
      f.setTransform(k, 0, 0, k, 0, 0)
      redraw()
    }
    const redraw = () => {
      placed.clear()
      colours = paint(el)
      now = null
      if (!live) return
      cancelAnimationFrame(frame)
      settle(at)
    }

    const onReach = (e: Event) => {
      if (!wide.matches) return
      const line = e.target instanceof Element && e.target.closest("[data-line] a")?.closest<HTMLElement>("[data-line]")
      if (line) go(lines.indexOf(line))
    }

    const resized = new ResizeObserver(size)
    resized.observe(el)
    resized.observe(list)
    size()
    // a reader who comes back lands on the line that was there
    scrolled = read()
    if (scrolled) {
      at = shown = scrolled
      lines.forEach((l, k) => l.toggleAttribute("data-on", k === at))
      if (at >= roomAt - 1) loadRoom()
      load().then(() => {
        if (gone) return
        live = true
        el.dataset.live = ""
        settle(at)
      })
    } else el.dataset.at = lines[0].dataset.line

    // the two maps are 5 KB, asked for when the page has nothing else to do. Then each figure is made ready, one
    // at a time, so that none is made under the thumb
    const ready = (i: number) => {
      if (gone || i === lines.length) return
      if (el.clientWidth) place(i)
      idle = window.setTimeout(ready, 60, i + 1)
    }
    let idle = window.setTimeout(() => load().then(() => ready(0), () => {}), 1500)
    window.addEventListener("scroll", onScroll, { passive: true })
    list.addEventListener("pointerover", onReach)
    list.addEventListener("focusin", onReach)
    window.addEventListener("theme", redraw)
    return () => {
      gone = true
      window.clearTimeout(idle)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(asked)
      resized.disconnect()
      window.removeEventListener("scroll", onScroll)
      list.removeEventListener("pointerover", onReach)
      list.removeEventListener("focusin", onReach)
      window.removeEventListener("theme", redraw)
    }
  }, [])

  return (
    <div ref={stage} className="stage" aria-hidden="true">
      <canvas className="absolute inset-0 h-full w-full" />
      <canvas className="absolute inset-0 h-full w-full" />
      {children}
    </div>
  )
}
