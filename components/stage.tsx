"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { landed, scene, trials, type Cell, type Shape, type Tone } from "@/lib/list-figures"
import { base } from "@/lib/site"

/** columns and rows of squares the picture of the room is read in, before the picture itself */
const MOSAIC = [44, 25] as const
/** squares in the crowd: as many as the cells of Viterbo that hold usable land */
const CROWD = 1000
/** in flight a pixel of the canvas is larger: nobody sees the edge of a square that moves, and a phone keeps its 60 frames */
const FLIGHT_DPR = 1.25
const FLIGHT = 620
const SPREAD = 260
/** the bar on top of the page */
const BAR = 56
/** a line waits this long for its map before the figure of the line before leaves without it */
const PATIENCE = 250

const FIRST = "pvsite"
const ITALY = "energy-forecast"
const ROOM = "slam-gaussian-splatting"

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

/** the two maps are read once a visit, so that a reader who comes back finds them here */
let province: Shape | null = null
let italy: Shape | null = null
let maps: Promise<void> | null = null
const load = () =>
  (maps ??= Promise.all([
    map("province", [{ id: "base", tone: "field", still: true }, ...(["out1", "out2", "out", "out4"] as const).map((tone, i) => ({ id: `kept${i + 1}`, tone }))], 0),
    map("italy", [{ id: "off", tone: "line", still: true }, { id: "on", tone: "out" }], 1),
  ]).then(
    ([a, b]) => {
      province = a
      italy = b
    },
    (error) => {
      // a tunnel, a phone that changes cell: the next line asks again
      maps = null
      throw error
    },
  ))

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
  /** lands last, on top of the others */
  last: boolean[]
}

interface Slot {
  x: number
  y: number
  w: number
  h: number
}

/** the part of a figure that does not move, as it is on the screen now */
interface Sheet {
  c: HTMLCanvasElement
  s: Slot
  alpha: number
}

/** a figure ready for the screen: its crowd, and how to draw it at rest */
interface Placed {
  crowd: Crowd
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
function crowd(cells: { cell: Cell; tone: string; last?: boolean }[]): Crowd {
  const area = cells.reduce((s, { cell }) => s + cell[2] * cell[3], 0)
  const all: { at: Cell; tone: string; last: boolean }[] = []
  for (const { cell: [x, y, w, h], tone, last = false } of cells) {
    const n = cells.length >= CROWD ? 1 : Math.max(1, (CROWD * w * h) / area)
    const cols = Math.max(1, Math.round(Math.sqrt((n * w) / h)))
    const rows = Math.max(1, Math.round(n / cols))
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) all.push({ at: [x + (i * w) / cols, y + (j * h) / rows, w / cols, h / rows], tone, last })
  }
  // left to right and top to bottom, so that squares that are near go to places that are near
  all.sort((a, b) => a.at[0] + a.at[1] * 0.6 - b.at[0] - b.at[1] * 0.6)
  return { n: all.length, at: Float32Array.from(all.flatMap((q) => q.at)), tone: all.map((q) => q.tone), last: all.map((q) => q.last) }
}

const lower = (s: Slot, dy: number): Slot => (dy ? { ...s, y: s.y + dy } : s)

/**
 * The figures behind the list. One crowd of squares makes all of them: for each line it goes from the
 * figure before to the next, and then it is still. The places are boxes in the page (`data-slot`), so the
 * stylesheet decides where each figure stands and how large it is. The list says which line is in focus.
 *
 * The first figure is a drawing in the page, so that it is there before any script. On a phone it moves with the
 * words, and the squares leave from where it is and land on it there. The others stay while the words pass.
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
    const ids = lines.map((l) => l.dataset.line!)
    const slots = ids.map((id) => list.querySelector<HTMLElement>(`[data-slot="${id}"]`)!)
    const tags = slots.map((s) => [...s.querySelectorAll<HTMLElement>(".tag")])
    const [firstAt, italyAt, roomAt] = [FIRST, ITALY, ROOM].map((id) => ids.indexOf(id))
    if (!c || !f) return

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 560px)")
    let dpr = 1
    /** the stage in pixels of the screen */
    let full = [0, 0]
    let colours = paint(el)
    let gone = false

    // ---- the figures ----
    let room: HTMLImageElement | null = null
    let mosaic: string[] | null = null
    const placed = new Map<number, Placed>()

    // unpacked away from the page, which goes on moving under the thumb. At rest it is a picture like any other
    const loadRoom = async () => {
      if (room) return
      const img = (room = new Image())
      img.className = "room"
      img.alt = ""
      img.src = `${base}/media/splatslam.webp`
      try {
        await img.decode()
        const [w, h] = MOSAIC
        const small = await createImageBitmap(await (await fetch(img.src)).blob(), { resizeWidth: w, resizeHeight: h, resizeQuality: "high" })
        if (gone) return
        const s = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d", { willReadFrequently: true })!
        s.drawImage(small, 0, 0, w, h)
        const px = s.getImageData(0, 0, w, h).data
        // squares that are on the screen already take their colours in flight
        if (shown === roomAt && !now) now = place(roomAt).crowd
        mosaic = Array.from({ length: w * h }, (_, i) => `rgb(${px[i * 4]} ${px[i * 4 + 1]} ${px[i * 4 + 2]})`)
        slots[roomAt].append(img)
        placed.delete(roomAt)
        if (at === roomAt) go(roomAt)
      } catch {
        // the squares of the room stay grey, and the next time it is asked for again
        room = null
      }
    }

    /** the box of a figure, in pixels of the canvas */
    const slot = (i: number): Slot => {
      const b = slots[i].getBoundingClientRect()
      const o = el.getBoundingClientRect()
      return { x: (b.left - o.left) * dpr, y: (b.top - o.top) * dpr, w: b.width * dpr, h: b.height * dpr }
    }
    /** how far the first figure has moved with the words since its squares were placed */
    const moved = (i: number) => (i === firstAt ? slot(i).y - place(i).slot.y : 0)

    const place = (i: number): Placed => {
      const was = placed.get(i)
      if (was) return was
      let s = slot(i)
      const id = ids[i]
      let p: Placed
      if (i === roomAt) {
        const [cols, rows] = MOSAIC
        const cells = Array.from({ length: cols * rows }, (_, k) => ({
          cell: snap([k % cols, Math.floor(k / cols), 1, 1], s, s.w / cols, 0),
          tone: mosaic?.[k] ?? colours.field,
        }))
        p = {
          crowd: crowd(cells),
          ground: null,
          slot: s,
          rest: (c) => {
            for (const { cell, tone } of cells) {
              c.fillStyle = tone
              c.fillRect(...cell)
            }
          },
        }
      } else {
        const tall = s.h > s.w
        const shape = i === firstAt ? province! : i === italyAt ? italy! : id === "perivallon-thesis" ? scene() : id === "agentrial" ? trials(tall) : landed(tall)
        const [cols, rows] = shape.box
        const gap = shape.gap ? Math.max(1, Math.round(shape.gap * dpr)) : 0
        let unit = s.w / cols
        if (shape.edge) {
          // whole pixels, and the last column and the last row end on the edge, without the gap that follows a cell
          unit = Math.max(1, Math.floor((s.w + gap) / cols))
          s = { ...s, x: s.x + s.w + gap - unit * cols, y: s.y + s.h + gap - unit * rows }
        } else if (shape.gap && cols < 90) unit = Math.max(1, Math.floor(unit))
        // the names on the figure follow it
        const box = slot(i)
        for (const [name, value] of [
          ["--fit", (unit * cols) / box.w],
          ["--x0", `${(s.x - box.x) / dpr}px`],
          ["--y0", `${(s.y - box.y) / dpr}px`],
        ])
          slots[i].style.setProperty(name as string, String(value))
        const layers = shape.layers.map((l) => ({ ...l, tone: colours[l.tone], cells: l.cells.map((cell) => snap(cell, s, unit, l.still && !shape.gap ? 0 : gap)) }))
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
          crowd: crowd(moving.flatMap((l) => l.cells.map((cell) => ({ cell, tone: l.tone, last: l.last })))),
          ground,
          slot: i === firstAt ? s : { ...s, x: Math.round(s.x), y: Math.round(s.y) },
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
    /** the line in focus, and the figure that is or was last at rest: -1 is paper */
    let at = 0
    let shown = firstAt
    let frame = 0
    let waiting = 0
    /** what is in flight now, and null at rest: the next flight leaves from here */
    let now: Crowd | null = null
    let sheets: Sheet[] = []

    /** what is in sight: the drawing or the picture in the page, the figure at rest, the one in flight, or paper */
    const see = (layer: "first" | "room" | "rest" | "air" | "none") => {
      if (list.dataset.layer === layer) return
      list.dataset.layer = layer
      canvas.style.visibility = layer === "rest" ? "" : "hidden"
      air.style.visibility = layer === "air" ? "" : "hidden"
    }

    /** where the province of Viterbo is in Italy: 11.45 east and 42.85 north, in cells of italy.svg */
    const spot = (s: Slot): Slot => {
      const unit = Math.max(1, Math.floor(s.w / italy!.box[0]))
      return { x: s.x + 28.8 * unit, y: s.y + 33.9 * unit, w: 6.35 * unit, h: 5.6 * unit }
    }

    const settle = (i: number) => {
      cancelAnimationFrame(frame)
      const own = i === firstAt ? "first" : i === roomAt && mosaic ? "room" : "rest"
      if (own === "rest") {
        // the canvas is as large as what is seen of the figure: a phone has few milliseconds to fill it
        const { slot: s, rest } = place(i)
        const [x, y] = [Math.max(0, Math.round(s.x)), Math.max(0, Math.round(s.y))]
        canvas.width = Math.max(1, Math.min(full[0], Math.round(s.x + s.w)) - x)
        canvas.height = Math.max(1, Math.min(full[1], Math.round(s.y + s.h)) - y)
        for (const [name, v] of Object.entries({ left: x, top: y, width: canvas.width, height: canvas.height })) canvas.style.setProperty(name, `${v / dpr}px`)
        c.translate(-x, -y)
        rest(c)
      }
      see(own)
      now = null
      shown = i
      list.dataset.at = ids[i]
      whole()
    }

    /** the map of this line is missing. Paper is right, the figure of another line is not */
    const empty = () => {
      cancelAnimationFrame(frame)
      see("none")
      now = null
      shown = -1
      delete list.dataset.at
    }

    const fly = (i: number) => {
      cancelAnimationFrame(frame)
      const to = place(i)
      const resting = !now
      let from = now!
      let left = sheets
      // between the province and the country the ground is a map too: one is a small part of the other
      let zoom: "in" | "out" | null = null
      if (resting) {
        const before = place(shown)
        const dy = moved(shown)
        from = dy ? { ...before.crowd, at: before.crowd.at.map((v, k) => (k % 4 === 1 ? v + dy : v)) } : before.crowd
        left = before.ground ? [{ c: before.ground, s: lower(before.slot, dy), alpha: 1 }] : []
        if (shown === firstAt && i === italyAt) zoom = "out"
        if (shown === italyAt && i === firstAt) zoom = "in"
      }
      const n = Math.max(from.n, to.crowd.n)
      const pair = { from: new Float32Array(n * 4), to: new Float32Array(n * 4), delay: new Float32Array(n) }
      const tones: [string, string][] = []
      const lands: boolean[] = []
      const top: boolean[] = []
      for (let k = 0; k < n; k++) {
        const a = Math.floor((k * from.n) / n)
        const b = Math.floor((k * to.crowd.n) / n)
        for (let j = 0; j < 4; j++) {
          pair.from[k * 4 + j] = from.at[a * 4 + j]
          pair.to[k * 4 + j] = to.crowd.at[b * 4 + j]
        }
        tones.push([from.tone[a], to.crowd.tone[b]])
        lands.push(to.crowd.last[b])
        top.push(lands[k] || from.last[a])
        pair.delay[k] = lands[k] ? SPREAD : (k / n) * SPREAD
      }
      // the find is on top of all the others. For the rest those of one colour together: a canvas is slow to change it
      const number = new Map<string, number>()
      for (const tone of [...from.tone, ...to.crowd.tone]) if (!number.has(tone)) number.set(tone, number.size)
      const rank = Float64Array.from(tones, ([a, b], k) => ((+top[k] * number.size + number.get(b)!) * number.size + number.get(a)!) * n + k).sort()
      const order = Uint16Array.from(rank, (r) => r % n)
      const flying: Crowd = { n, at: Float32Array.from(pair.from), tone: tones.map((t) => t[0]), last: lands }
      now = flying
      const start = performance.now()
      delete list.dataset.at
      const step = (time: number) => {
        const t = Math.max(0, time - start)
        const all = Math.min(1, t / (FLIGHT + SPREAD))
        if (all === 1) return settle(i)
        const dy = moved(i)
        const landing = lower(to.slot, dy)
        sheets = []
        if (zoom) {
          // the zoom keeps a constant speed for the eye, and the place moves with the size
          const [small, big] = zoom === "out" ? [spot(landing), left[0].s] : [spot(left[0].s), landing]
          const near = zoom === "out" ? 1 - all : all
          const w = big.w * (small.w / big.w) ** ease(1 - near)
          const q = (big.w - w) / (big.w - small.w)
          const s = { x: big.x + (small.x - big.x) * q, y: big.y + (small.y - big.y) * q, w, h: (w * big.h) / big.w }
          const land: Sheet = { c: zoom === "out" ? left[0].c : to.ground!, s, alpha: Math.min(1, near * 4) }
          const country: Sheet = { c: zoom === "out" ? to.ground! : left[0].c, s: zoom === "out" ? landing : left[0].s, alpha: 1 - near }
          sheets = zoom === "out" ? [land, country] : [country, land]
        } else {
          for (const g of left) sheets.push({ ...g, alpha: g.alpha * (1 - all * 2.5) })
          if (to.ground) sheets.push({ c: to.ground, s: landing, alpha: all * 2.5 - 1.5 })
          sheets = sheets.filter((g) => g.alpha > 0)
        }
        f.clearRect(0, 0, full[0], full[1])
        for (const g of sheets) {
          f.globalAlpha = g.alpha
          f.drawImage(g.c, g.s.x, g.s.y, g.s.w, g.s.h)
        }
        f.globalAlpha = 1
        let brush = ""
        for (const k of order) {
          const local = Math.min(1, Math.max(0, (t - pair.delay[k]) / FLIGHT))
          const e = ease(local)
          const o = k * 4
          for (let j = 0; j < 4; j++) flying.at[o + j] = pair.from[o + j] + (pair.to[o + j] + (j === 1 ? dy : 0) - pair.from[o + j]) * e
          const tone = tones[k][local > 0.5 ? 1 : 0]
          flying.tone[k] = tone
          if (tone !== brush) f.fillStyle = brush = tone
          f.fillRect(flying.at[o], flying.at[o + 1], flying.at[o + 2], flying.at[o + 3])
        }
        see("air")
        frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }

    /** the two maps are asked for again at each line that would use one */
    const has = (i: number) => (i !== firstAt && i !== italyAt) || !!province
    const go = (i: number, still?: boolean) => {
      window.clearTimeout(waiting)
      at = i
      lines.forEach((l, k) => l.toggleAttribute("data-on", k === i))
      if (i >= roomAt - 1) loadRoom()
      if (i === italyAt && !italy) {
        waiting = window.setTimeout(empty, PATIENCE)
        const then = (next: () => void) => () => {
          if (gone || at !== i) return
          window.clearTimeout(waiting)
          next()
        }
        load().then(then(() => go(i, still)), then(empty))
        return
      }
      const flies = shown >= 0 && has(i) && (now || has(shown))
      if (still || !flies || calm.matches || document.hidden) settle(i)
      else fly(i)
      if (!province && !still) prepare()
    }

    // ---- which line is in focus, and what the words touch ----
    let tops: number[] = []
    /** where the first figure ends */
    let low = 0
    let range = [0, 1]
    let scrolled = -1
    /** the papers of the words, in the page, or on a wide screen in the stage, where both stand still */
    let papers: { line: number; box: DOMRect }[] = []
    const rows = [...list.querySelectorAll<HTMLElement>("[data-row]")]
    const measure = () => {
      const y = window.scrollY
      tops = lines.map((l) => l.getBoundingClientRect().top + y)
      const map = slots[firstAt].getBoundingClientRect()
      low = map.bottom - map.height * 0.08 + y
      const box = list.getBoundingClientRect()
      const own = el.getBoundingClientRect()
      range = [box.top + y - BAR, box.height - own.height]
      const dy = wide.matches ? -own.top : y
      papers = [...list.querySelectorAll(".strip, .facts")].flatMap((s) => {
        const text = s.closest(".line-text")
        const line = text ? lines.indexOf(text.closest<HTMLElement>("[data-line]")!) : -1
        return [...s.getClientRects()].filter((r) => r.width).map((r) => ({ line, box: new DOMRect(r.x, r.y + dy, r.width, r.height) }))
      })
    }
    const read = () => {
      const y = window.scrollY
      if (wide.matches) return Math.max(0, Math.min(lines.length - 1, Math.floor(((y - range[0]) / range[1]) * lines.length)))
      // the first figure goes up with its words, and the next comes when it is gone: until then half of a map would vanish in sight
      const edge = Math.min(y + window.innerHeight * 0.6, low > y + BAR ? tops[firstAt + 1] : Infinity)
      let i = 0
      while (i + 1 < tops.length && tops[i + 1] < edge) i++
      return i
    }
    /**
     * A name on a figure is whole or absent: words that pass over it, or over what it names, do not leave half of it.
     * So is my own under the bar.
     */
    const whole = () => {
      const y = window.scrollY
      const pinned = wide.matches && y <= range[0] + range[1]
      for (const r of rows) {
        const b = !pinned && r.getBoundingClientRect()
        r.toggleAttribute("data-cut", b && b.top + b.height * 0.2 < BAR && b.bottom > BAR)
      }
      if (shown < 0 || now || !tags[shown].length) return
      const top = el.getBoundingClientRect().top
      const up = wide.matches ? top : -y
      const over = papers.filter(({ line }) => !wide.matches || line < 0 || line === shown).map((p) => p.box)
      const hit = (left: number, top: number, right: number, bottom: number) =>
        top < BAR || right > window.innerWidth || bottom > window.innerHeight || over.some((o) => o.right > left && o.left < right && o.bottom + up > top && o.top + up < bottom)
      const own = slots[shown].getBoundingClientRect()
      const cuts = tags[shown].map((tag) => {
        const b = tag.getBoundingClientRect()
        if (hit(b.left, b.top, b.right, b.bottom)) return true
        const [x, y] = (tag.dataset.of ?? "").split(" ").map(Number)
        return !!y && hit(own.left + own.width * x, own.top + own.height * y, own.left + own.width * x, own.top + own.height * y)
      })
      tags[shown].forEach((tag, k) => tag.toggleAttribute("data-cut", cuts[k]))
    }
    let asked = 0
    const onScroll = () => {
      asked ||= requestAnimationFrame(() => {
        asked = 0
        const i = read()
        // on a wide screen the pointer has the last word until the page moves on to another line
        if (i !== scrolled) {
          scrolled = i
          if (i !== at) go(i)
        }
        whole()
      })
    }

    const size = () => {
      dpr = Math.min(3, window.devicePixelRatio || 1)
      const [w, h] = [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)]
      // on paper there is no stage
      if (!w || !h) return
      measure()
      placed.delete(firstAt)
      if (w === full[0] && h === full[1]) return onScroll()
      full = [w, h]
      const k = Math.min(1, FLIGHT_DPR / dpr)
      air.width = Math.round(w * k)
      air.height = Math.round(h * k)
      f.setTransform(k, 0, 0, k, 0, 0)
      // squares have nothing to smooth
      f.imageSmoothingEnabled = false
      // a phone that turns has other lines in sight
      scrolled = at = read()
      redraw()
    }
    const redraw = () => {
      placed.clear()
      colours = paint(el)
      now = null
      go(at, true)
    }

    const onReach = (e: Event) => {
      if (!wide.matches) return
      const line = e.target instanceof Element && e.target.closest("[data-line] a")?.closest<HTMLElement>("[data-line]")
      if (line && lines.indexOf(line) !== at) go(lines.indexOf(line))
    }
    /** on a phone the figure in sight opens its work, and a text its own */
    const onTap = (e: MouseEvent) => {
      if (wide.matches || !(e.target instanceof Element) || e.target.closest("a, dl, header")) return
      const b = slots[at].getBoundingClientRect()
      const text = e.target.closest(".strip")
      const line = text ? text.closest("[data-line]") : list.dataset.layer !== "none" && e.clientX >= b.left && e.clientX < b.right && e.clientY >= b.top && e.clientY < b.bottom && lines[at]
      if (line) line.querySelector("a")!.click()
    }

    /** makes each figure ready, one at a time, so that none is made under the thumb */
    const ready = (i: number) => {
      if (gone || i === lines.length) return
      if (el.clientWidth && has(i)) place(i)
      idle = window.setTimeout(ready, 60, i + 1)
    }
    const prepare = () =>
      void load().then(
        () => {
          // the name on the first map waits for the map
          if (!gone) list.dataset.map = ""
        },
        () => {},
      )

    if (province) list.dataset.map = ""
    const resized = new ResizeObserver(size)
    resized.observe(el)
    resized.observe(list)
    // a reader who comes back lands on the line that was there
    size()
    document.fonts.ready.then(() => !gone && el.clientWidth && measure())

    // the two maps are 5 KB. The first is on the screen already
    let idle = window.setTimeout(() => {
      prepare()
      idle = window.setTimeout(ready, 900, 0)
    }, 500)
    window.addEventListener("scroll", onScroll, { passive: true })
    list.addEventListener("pointerover", onReach)
    list.addEventListener("focusin", onReach)
    list.addEventListener("click", onTap)
    window.addEventListener("theme", redraw)
    return () => {
      gone = true
      window.clearTimeout(idle)
      window.clearTimeout(waiting)
      cancelAnimationFrame(frame)
      cancelAnimationFrame(asked)
      resized.disconnect()
      window.removeEventListener("scroll", onScroll)
      list.removeEventListener("pointerover", onReach)
      list.removeEventListener("focusin", onReach)
      list.removeEventListener("click", onTap)
      window.removeEventListener("theme", redraw)
    }
  }, [])

  return (
    <div ref={stage} className="stage" aria-hidden="true">
      <canvas className="absolute" />
      <canvas className="absolute inset-0 h-full w-full" />
      {children}
    </div>
  )
}
