import { SHAPES, type Cell, type Shape, type Tone } from "@/lib/list-figures"
import { base } from "@/lib/site"

/** columns and rows of squares the picture of the room is read in, before the picture itself */
const MOSAIC = [44, 25] as const
/** squares in the crowd: as many as the cells of Viterbo that hold usable land */
const CROWD = 1000
/** in flight a pixel of the canvas is larger: nobody sees the edge of a square that moves, and a phone keeps its 60 frames */
const FLIGHT_DPR = 1.25
/** the squares do not leave together: the last one goes after this part of the flight */
const SPREAD = 0.3
/** a figure waits this long for its map before the one in sight leaves without it */
const PATIENCE = 250
/** a mark in a row that has a name is at most this much taller than it is wide */
const TALL = 1.5

const FIRST = "pvsite"
const ITALY = "energy-forecast"
const ROOM = "slam-gaussian-splatting"

type Curve = (t: number) => number
/** under a finger the squares go along with it: they leave slowly, and half of the way is half of the drag */
const along: Curve = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** without a flight a figure is gone before the half of the way, and the other comes after it: two of them, one over the other, would be read as one */
const going = (p: number) => Math.max(0, 1 - p * 2.4)
const coming = (p: number) => Math.max(0, p * 2.4 - 1.4)

/** the times and the curve of app/globals.css, for what is drawn by hand */
function pace(el: Element) {
  const css = getComputedStyle(el)
  const read = (name: string) => css.getPropertyValue(name).trim()
  const ms = (name: string) => parseFloat(read(name)) * (read(name).endsWith("ms") ? 1 : 1000)
  const curve = read("--ease")
  const [x1, y1, x2, y2] = (curve.match(/-?\d*\.?\d+/g) ?? [0.2, 0, 0, 1]).map(Number)
  const on = (a: number, b: number, u: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3
  // its height at 257 places, read once
  const heights = new Float32Array(257)
  for (let i = 0, u = 0; i <= 256; i++) {
    while (u < 1 && on(x1, x2, u) < i / 256) u += 1 / 2048
    heights[i] = i === 256 ? 1 : on(y1, y2, Math.min(1, u))
  }
  const ease: Curve = (t) => {
    const i = Math.min(255, Math.floor(t * 256))
    return heights[i] + (heights[i + 1] - heights[i]) * (t * 256 - i)
  }
  return { flight: ms("--draw"), hand: ms("--hand"), fade: ms("--turn"), curve, ease }
}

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
      // a tunnel, a phone that changes cell: the next figure asks again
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

/** a flight from one figure to another. `draw` puts the squares where they are after a part of it, from 0 to 1 */
interface Trip {
  from: number
  to: number
  draw(t: number): void
}

/** with reduced motion, a figure that comes in over the one that goes out, as far as a finger has brought it */
interface Blend {
  to: number
  next: HTMLElement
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

/** which square of a figure becomes which of the next, when each leaves, and the order they are painted in */
function match(a: Crowd, b: Crowd) {
  const n = Math.max(a.n, b.n)
  const from = new Float32Array(n * 4)
  const to = new Float32Array(n * 4)
  const delay = new Float32Array(n)
  const tones: [string, string][] = []
  /** on top of all the others: the find, in the figure that it leaves and in the one where it lands */
  const high: boolean[] = []
  for (let k = 0; k < n; k++) {
    const i = Math.floor((k * a.n) / n)
    const j = Math.floor((k * b.n) / n)
    for (let o = 0; o < 4; o++) {
      from[k * 4 + o] = a.at[i * 4 + o]
      to[k * 4 + o] = b.at[j * 4 + o]
    }
    tones.push([a.tone[i], b.tone[j]])
    high.push(b.last[j] || a.last[i])
    delay[k] = b.last[j] ? SPREAD : (k / n) * SPREAD
  }
  // the find is on top of all the others. For the rest those of one colour together: a canvas is slow to change it
  const number = new Map<string, number>()
  for (const tone of [...a.tone, ...b.tone]) if (!number.has(tone)) number.set(tone, number.size)
  const rank = Float64Array.from(tones, ([x, y], k) => ((+high[k] * number.size + number.get(y)!) * number.size + number.get(x)!) * n + k).sort()
  return { n, from, to, delay, tones, high, order: Uint16Array.from(rank, (v) => v % n) }
}

/** what the plate can ask of its figures */
export interface Flight {
  /** the figure to show, by its place in the list. `cut` puts it there at once */
  show(i: number, cut?: boolean): void
  /** a finger takes the figure towards another: from 0, where it is, to 1, where it goes. False when there is nothing to take */
  pull(i: number, p: number): boolean
  /** the finger is gone: on to the other figure, or back to the one that was there. False when it had taken nothing */
  drop(on: boolean): boolean
  /** somebody is about to choose: what is large and not here yet is asked for */
  wake(): void
  end(): void
}

/**
 * The figures of the plate. One crowd of squares makes all of them: it leaves a figure and builds the next, and then it is
 * still. The places are boxes in the page (`data-slot`), so the stylesheet decides where each figure stands and how large it is.
 *
 * The first figure is a drawing in the page, so that it is there before any script, and the room at rest is the picture itself.
 */
export function flight(el: HTMLElement, ids: string[]): Flight {
  const slots = ids.map((id) => el.querySelector<HTMLElement>(`[data-slot="${id}"]`)!)
  const [firstAt, italyAt, roomAt] = [FIRST, ITALY, ROOM].map((id) => ids.indexOf(id))
  const drawing = slots[firstAt]
  /** two sheets for what is at rest, so that one can go out while the other comes in, and one for what is in flight */
  const [one, two, air] = el.querySelectorAll("canvas")
  const f = air.getContext("2d")
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
  if (!f) return { show: () => {}, pull: () => false, drop: () => false, wake: () => {}, end: () => {} }

  let dpr = 1
  /** the sheets in pixels of the screen, and where they start in the stage: on a whole pixel, or every edge would be blurred */
  let full = [0, 0]
  let start = [0, 0]
  let colours = paint(el)
  let time = pace(el)
  let gone = false

  // ---- the figures ----
  let room: HTMLImageElement | null = null
  let mosaic: string[] | null = null
  const placed = new Map<number, Placed>()
  const pairs = new Map<string, ReturnType<typeof match>>()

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
      pairs.clear()
      if (at === roomAt) show(roomAt)
    } catch {
      // the squares of the room stay grey, and the next time it is asked for again
      room = null
    }
  }

  /** the box of a figure, in pixels of the canvas */
  const slot = (i: number): Slot => {
    const b = slots[i].getBoundingClientRect()
    const o = el.getBoundingClientRect()
    return { x: (b.left - o.left - start[0]) * dpr, y: (b.top - o.top - start[1]) * dpr, w: b.width * dpr, h: b.height * dpr }
  }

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
      const shape = i === firstAt ? province! : i === italyAt ? italy! : SHAPES[id]()
      const [cols, rows] = shape.box
      let gap = shape.gap ? Math.max(1, Math.round(shape.gap * dpr)) : 0
      let unit = s.w / cols
      let fit = (cell: Cell, gap: number): Cell => snap(cell, s, unit, gap)
      if (shape.stretch) {
        const [across, down, least] = [s.w / cols, s.h / rows, Math.round(shape.stretch * dpr)]
        fit = ([x, y, w, h]) => {
          const [left, top] = [Math.round(s.x + x * across), Math.round(s.y + y * down)]
          return [left, top, Math.max(least, Math.round(s.x + (x + w) * across) - left), Math.max(1, Math.round(h * down))]
        }
      } else if (shape.names) {
        // the first mark stands on one edge of the box and the last ends on the other, whatever the width is. The height is
        // free: a mark takes what its row leaves, and the last row stands on the bottom
        const [over, side, least] = [shape.names.over, shape.names.side, 6].map((v) => Math.round(v * dpr))
        const right = Math.round(s.x + s.w)
        const top = Math.round(s.y)
        let left = Math.round(s.x)
        const row = (s.h + least) / rows - least
        const aside = row - over < (0.9 * s.w) / cols
        if (aside) left += side
        const head = aside ? 0 : over
        const wide = (right - left + gap) / cols
        const tall = Math.floor(Math.min(wide * TALL, row - head))
        const pitch = Math.floor((s.h - head - tall) / (rows - 1))
        fit = ([x, y], gap) => {
          const from = Math.round(left + x * wide)
          return [from, top + y * pitch + head, Math.round(left + (x + 1) * wide) - from - gap, tall]
        }
        s = { ...s, x: left, w: right - left }
        slots[i].dataset.names = aside ? "side" : "over"
        slots[i].style.setProperty("--pitch", `${pitch / dpr}px`)
        slots[i].style.setProperty("--middle", `${tall / 2 / dpr}px`)
      } else {
        if (gap && cols < 90) {
          unit = Math.max(1, Math.floor(unit))
          // small cells have less paper between them, or the figure would fade
          gap = Math.min(gap, Math.floor(unit / 4))
        }
        // the names on the figure follow it
        slots[i].style.setProperty("--fit", String((unit * cols) / s.w))
        const anchor = Number(getComputedStyle(slots[i]).getPropertyValue("--anchor"))
        const [w, h] = [unit * cols, unit * rows]
        if (gap) s = { x: s.x + (s.w - w) * anchor, y: s.y + (s.h - h) * anchor, w, h }
      }
      const layers = shape.layers.map((l) => ({ ...l, tone: colours[l.tone], cells: l.cells.map((cell) => fit(cell, l.still && !shape.gap ? 0 : gap)) }))
      const moving = layers.filter((l) => !l.still)
      const fixed = layers.filter((l) => l.still)
      let ground: HTMLCanvasElement | null = null
      if (fixed.length) {
        ground = document.createElement("canvas")
        ground.width = Math.max(1, Math.ceil(s.w))
        ground.height = Math.max(1, Math.ceil(s.h))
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

  const matched = (a: number, b: number) => {
    const key = `${a}-${b}`
    const pair = pairs.get(key) ?? match(place(a).crowd, place(b).crowd)
    pairs.set(key, pair)
    return pair
  }

  // ---- what is in sight ----
  /** the figure asked for, and the one that is or was last at rest: -1 is paper */
  let at = 0
  let shown = firstAt
  let frame = 0
  let waiting = 0
  /** what is in flight now, and null at rest: the next flight leaves from here */
  let now: Crowd | null = null
  let sheets: Sheet[] = []
  /** the drawing or the picture in the page, a sheet, the air, or nothing: one at a time */
  let top: HTMLElement | null = drawing

  /** `from` is how much of the two is in sight already, the old one and the next, when the next comes in and does not take the place at once */
  const see = (next: HTMLElement | null, from?: [number, number]) => {
    if (top === next) return
    if (top) {
      top.style.visibility = "hidden"
      if (from?.[0]) top.animate([{ visibility: "visible", opacity: from[0] }, { visibility: "visible", opacity: 0 }], { duration: time.hand * from[0], easing: "linear" })
    }
    if (next) {
      next.getAnimations().forEach((a) => a.cancel())
      next.style.visibility = "visible"
      if (from) next.animate([{ opacity: from[1] }, { opacity: 1 }], { duration: time.fade, delay: time.hand * from[0], easing: time.curve, fill: "backwards" })
    }
    top = next
  }
  /** the names stand on a figure at rest */
  const name = (i: number) => slots.forEach((s, k) => s.toggleAttribute("data-rest", k === i))

  /** the figure at rest: the drawing or the picture in the page, or a sheet that is not in sight */
  const still = (i: number): HTMLElement => {
    if (i === firstAt) return drawing
    if (i === roomAt && mosaic) return room!
    const sheet = top === one ? two : one
    const c = sheet.getContext("2d")!
    c.clearRect(0, 0, full[0], full[1])
    place(i).rest(c)
    return sheet
  }

  const settle = (i: number, from?: [number, number]) => {
    cancelAnimationFrame(frame)
    see(still(i), from)
    now = null
    trip = null
    shown = i
    name(i)
  }

  /** the map of this work is missing. Paper is right, the figure of another work is not */
  const empty = () => {
    cancelAnimationFrame(frame)
    see(null)
    now = trip = null
    shown = -1
    name(-1)
  }

  // ---- the flight ----
  /** where the province of Viterbo is in Italy: 11.45 east and 42.85 north, in cells of italy.svg */
  const spot = (s: Slot): Slot => {
    const unit = Math.max(1, Math.floor(s.w / italy!.box[0]))
    return { x: s.x + 28.8 * unit, y: s.y + 33.9 * unit, w: 6.35 * unit, h: 5.6 * unit }
  }

  /** the squares are cut out of whole cells: until they leave no line of paper may show between them */
  const seam = 0.6 * dpr

  const leave = (i: number, ease: Curve): Trip => {
    const to = place(i)
    const before = now ? null : place(shown)
    const from = before ? before.crowd : now!
    const left: Sheet[] = before ? (before.ground ? [{ c: before.ground, s: before.slot, alpha: 1 }] : []) : sheets
    // between the province and the country the ground is a map too: one is a small part of the other
    const zoom = !before ? null : shown === firstAt && i === italyAt ? "out" : shown === italyAt && i === firstAt ? "in" : null
    const pair = before ? matched(shown, i) : match(from, to.crowd)
    const { n, tones, order } = pair
    const flying: Crowd = { n, at: Float32Array.from(pair.from), tone: tones.map((t) => t[0]), last: pair.high }
    now = flying
    name(-1)
    const draw = (all: number) => {
      sheets = []
      if (zoom) {
        // the zoom keeps a constant speed for the eye, and the place moves with the size
        const [small, big] = zoom === "out" ? [spot(to.slot), left[0].s] : [spot(left[0].s), to.slot]
        const near = zoom === "out" ? 1 - all : all
        const w = big.w * (small.w / big.w) ** (zoom === "out" ? ease(all) : 1 - ease(all))
        const q = (big.w - w) / (big.w - small.w)
        const s = { x: big.x + (small.x - big.x) * q, y: big.y + (small.y - big.y) * q, w, h: (w * big.h) / big.w }
        const land: Sheet = { c: zoom === "out" ? left[0].c : to.ground!, s, alpha: Math.min(1, near * 4) }
        const country: Sheet = { c: zoom === "out" ? to.ground! : left[0].c, s: zoom === "out" ? to.slot : left[0].s, alpha: 1 - near }
        sheets = zoom === "out" ? [land, country] : [country, land]
      } else {
        for (const g of left) sheets.push({ ...g, alpha: g.alpha * (1 - all * 2.5) })
        if (to.ground) sheets.push({ c: to.ground, s: to.slot, alpha: all * 2.5 - 1.5 })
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
        const local = Math.min(1, Math.max(0, (all - pair.delay[k]) / (1 - SPREAD)))
        const e = ease(local)
        const more = local ? 0 : seam
        const o = k * 4
        for (let j = 0; j < 4; j++) flying.at[o + j] = pair.from[o + j] + (pair.to[o + j] - pair.from[o + j]) * e
        const tone = tones[k][local > 0.5 ? 1 : 0]
        flying.tone[k] = tone
        if (tone !== brush) f.fillStyle = brush = tone
        f.fillRect(flying.at[o], flying.at[o + 1], flying.at[o + 2] + more, flying.at[o + 3] + more)
      }
      see(air)
    }
    return { from: before ? shown : -1, to: i, draw }
  }

  /** a flight by the clock, from where it is to its end, or back */
  const run = (trip: Trip, since: number, on: boolean) => {
    cancelAnimationFrame(frame)
    // from the press, and not from the first frame after it
    const begin = performance.now()
    const step = () => {
      const t = since + ((performance.now() - begin) / time.flight) * (on ? 1 : -1.5)
      if (t >= 1) return settle(trip.to)
      if (t <= 0 && !on) return settle(trip.from)
      trip.draw(t)
      frame = requestAnimationFrame(step)
    }
    // the first frame lays out the words, and the crowd leaves in the next one: a slow phone cannot do both in one
    frame = requestAnimationFrame(since || trip.from < 0 ? step : () => (frame = requestAnimationFrame(step)))
  }

  /** the two maps are asked for again at each work that would use one */
  const has = (i: number) => (i !== firstAt && i !== italyAt) || !!province
  const flies = (i: number) => shown >= 0 && has(i) && (!!now || has(shown)) && !calm.matches && !document.hidden
  const show = (i: number, cut?: boolean) => {
    window.clearTimeout(waiting)
    trip = null
    unmix()
    at = i
    if (i >= roomAt - 1) loadRoom()
    if (i === italyAt && !italy) {
      waiting = window.setTimeout(empty, PATIENCE)
      const then = (next: () => void) => () => {
        if (gone || at !== i) return
        window.clearTimeout(waiting)
        next()
      }
      load().then(then(() => show(i, cut)), then(empty))
      return
    }
    if (cut || !flies(i)) settle(i, cut ? undefined : [1, 0])
    else run(leave(i, time.ease), 0, true)
    if (!province && !cut) load().catch(() => {})
  }

  // ---- under a finger ----
  let trip: Trip | null = null
  let blend: Blend | null = null
  let pulled = 0
  /** the one that goes and the one that comes, each as much in sight as the finger says */
  const mix = (next: HTMLElement, p: number) => {
    next.style.visibility = "visible"
    next.style.opacity = String(coming(p))
    top!.style.opacity = String(going(p))
  }
  const unmix = () => {
    if (!blend) return
    blend.next.style.opacity = top!.style.opacity = ""
    blend.next.style.visibility = "hidden"
    blend = null
  }
  const pull = (i: number, p: number) => {
    pulled = Math.max(0.001, Math.min(0.94, p))
    if (calm.matches) {
      if (blend?.to !== i) {
        unmix()
        if (!top || i === shown || (i === italyAt && !italy)) return false
        if (i >= roomAt - 1) loadRoom()
        const next = still(i)
        next.getAnimations().forEach((a) => a.cancel())
        blend = { to: i, next }
        name(-1)
      }
      mix(blend.next, pulled)
      return true
    }
    if (!trip || trip.to !== i) {
      if (trip) settle(trip.from)
      if (now || i === shown || !flies(i)) return false
      if (i >= roomAt - 1) loadRoom()
      trip = leave(i, along)
    }
    const mine = trip
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => mine.draw(pulled))
    return true
  }
  const drop = (on: boolean) => {
    if (blend) {
      const { to, next } = blend
      const was = top!
      unmix()
      if (on) {
        at = shown = to
        see(next, [going(pulled), coming(pulled)])
      } else {
        // back: as if the other one had been there
        top = next
        see(was, [coming(pulled), going(pulled)])
      }
      name(shown)
      // the picture came while the finger was down
      if (on && to === roomAt && mosaic && next !== room) settle(to, [1, 0])
      return true
    }
    if (!trip) return false
    const mine = trip
    trip = null
    if (on) at = mine.to
    run(mine, pulled, on)
    return true
  }

  // ---- the size, and the theme ----
  const redraw = () => {
    unmix()
    placed.clear()
    pairs.clear()
    colours = paint(el)
    now = null
    show(at, true)
  }
  const size = () => {
    dpr = Math.min(3, window.devicePixelRatio || 1)
    const box = el.getBoundingClientRect()
    const from = [box.left + window.scrollX, box.top + window.scrollY].map((v) => Math.ceil(v * dpr - 0.02) / dpr - v)
    const [w, h] = [Math.round((box.width - from[0]) * dpr), Math.round((box.height - from[1]) * dpr)]
    // on paper there is no stage
    if (!el.clientWidth || (w === full[0] && h === full[1])) return
    full = [w, h]
    start = from
    time = pace(el)
    // as large as the stage from now on: a change of figure must not ask the page for a new layout
    for (const sheet of [one, two]) [sheet.width, sheet.height] = full
    for (const sheet of [one, two, air]) sheet.style.cssText = `inset:${start[1]}px auto auto ${start[0]}px;width:${w / dpr}px;height:${h / dpr}px;visibility:${sheet.style.visibility}`
    const k = Math.min(1, FLIGHT_DPR / dpr)
    air.width = Math.round(w * k)
    air.height = Math.round(h * k)
    f.setTransform(k, 0, 0, k, 0, 0)
    // squares have nothing to smooth
    f.imageSmoothingEnabled = false
    redraw()
  }

  /** makes each figure ready, and then each way to the next one, a step at a time, so that nothing is made while one flies */
  const ready = (step: number) => {
    const n = ids.length
    if (gone || step === n * 2) return
    const i = step % n
    const next = (i + 1) % n
    if (el.clientWidth && has(i)) {
      if (step < n) place(i)
      else if (!calm.matches && has(next)) matched(i, next)
    }
    idle = window.setTimeout(ready, 60, step + 1)
  }
  const resized = new ResizeObserver(size)
  resized.observe(el)
  size()
  // the two maps are 5 KB. The first is on the screen already
  let idle = window.setTimeout(() => {
    load().catch(() => {})
    idle = window.setTimeout(ready, 900, 0)
  }, 500)
  window.addEventListener("theme", redraw)

  return {
    show,
    pull,
    drop,
    wake: () => void loadRoom(),
    end: () => {
      gone = true
      window.clearTimeout(idle)
      window.clearTimeout(waiting)
      cancelAnimationFrame(frame)
      resized.disconnect()
      window.removeEventListener("theme", redraw)
    },
  }
}
