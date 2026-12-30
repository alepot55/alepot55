/**
 * The first figure must not move by a pixel: while the page comes, while a line reads it on a load, when it stops, when the squares of a flight have landed
 * on it, and at the end of a fade. It is looked at with the scale of real screens, which `deviceScaleFactor` does not give: a
 * browser of its own for each. `npm run browser -- plate`.
 */
import { chromium } from "playwright"
import { serve } from "./serve.mjs"

const SCREENS = [
  [1440, 900, 1],
  [1536, 864, 1.25],
  [1704, 890, 1.5],
  [412, 860, 2.625],
  [360, 740, 3],
]
/** pixels that may change: where a border cuts the squares that have landed */
const CUT = 3500

export async function plate({ B, check }) {
  const look = async ([width, height, scale, reducedMotion]) => {
    const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"], args: [`--force-device-scale-factor=${scale}`, `--window-size=${width},${height}`] })
    const context = await browser.newContext({ viewport: null, reducedMotion })
    const page = await context.newPage()
    const where = `${width}x${height}@${scale}, ${reducedMotion === "reduce" ? "less motion" : "motion"}`
    // the names on the figure come and go by themselves
    await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: ".slot > .tag, .slot > :not(:has(svg), svg, img) { visibility: hidden !important }" }))))
    // where it is painted in every frame, from the first one with its letters: they come before it, unless the machine is very busy. A frame
    // that starts has still to be put in order, so the place is asked of an observer, which has the one that is painted
    await page.addInitScript(() => {
      window.stood = []
      const place = new IntersectionObserver(([{ boundingClientRect: q }]) => {
        place.disconnect()
        const at = [q.x, q.y, q.width].map((v) => v.toFixed(3)).join(" ")
        if (q.width && window.stood.at(-1) !== at) window.stood.push(at)
      })
      const step = () => {
        const first = document.querySelector(".first")
        if (first && [...document.fonts].some((f) => f.status === "loaded")) place.observe(first)
        requestAnimationFrame(step)
      }
      step()
    })
    /** stops what moves on the plate as it starts or a moment before its end, and gives the picture of the first figure */
    const held = (at) =>
      page.evaluate((at) => new Promise((done, lost) => {
        const from = performance.now()
        const step = () => {
          const all = [...document.querySelectorAll(".first, .stage > canvas")].flatMap((e) => e.getAnimations({ subtree: e.matches(".first") })).filter((a) => a.playState !== "finished")
          for (const a of all) {
            a.pause()
            a.currentTime = at ? a.effect.getComputedTiming().endTime - 0.5 : 0.01
          }
          if (all.length) done()
          else if (performance.now() - from > 6000) lost(new Error("nothing moves"))
          else requestAnimationFrame(step)
        }
        step()
      }), at)
    const picture = async () => {
      await page.waitForTimeout(120)
      const clip = await page.evaluate(() => {
        const q = document.querySelector(".first").getBoundingClientRect()
        return { x: Math.floor(q.x), y: Math.floor(q.y), width: Math.floor(q.width), height: Math.floor(q.height) }
      })
      return (await page.screenshot({ clip })).toString("base64")
    }
    const free = () => page.evaluate(() => document.querySelectorAll(".first, .stage > canvas").forEach((e) => e.getAnimations({ subtree: true }).forEach((a) => a.finish())))
    const changed = (a, b) =>
      page.evaluate(async (files) => {
        const [p, q] = await Promise.all(files.map(async (f) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${f}`)).blob())
          const c = new OffscreenCanvas(image.width, image.height).getContext("2d")
          c.drawImage(image, 0, 0)
          return c.getImageData(0, 0, image.width, image.height).data
        }))
        let [n, green] = [0, 0]
        for (let i = 0; i < p.length; i += 4) if (Math.max(...[0, 1, 2].map((k) => Math.abs(p[i + k] - q[i + k]))) > 8) n++
        for (let i = 0; i < p.length; i += 4) if (q[i + 1] - q[i] > 40) green++
        return green ? n : "there is no figure"
      }, [a, b])
    /** plays what is held on the figure, and gives the frames as they are shown: a page that is held is painted anew, and shows no fault */
    const film = async () => {
      const screen = await context.newCDPSession(page)
      const frames = []
      screen.on("Page.screencastFrame", ({ data, sessionId }) => {
        frames.push(data)
        screen.send("Page.screencastFrameAck", { sessionId }).catch(() => {})
      })
      await screen.send("Page.startScreencast", { format: "png", maxWidth: 8000, maxHeight: 8000 })
      await page.evaluate(() => {
        const all = document.querySelector(".first").getAnimations({ subtree: true })
        for (const a of all) {
          a.currentTime = 300
          a.playbackRate = 0.5
          a.play()
        }
        return Promise.all(all.map((a) => a.finished))
      })
      await screen.send("Page.stopScreencast")
      return frames.filter((_, i) => i % Math.ceil(frames.length / 12) === 0)
    }
    /** in how many frames the line is seen, and in the worst of them how many points behind it are not as at the end */
    const read = async (frames) => {
      const rest = (await page.screenshot()).toString("base64")
      return page.evaluate(async ([frames, rest]) => {
        const points = async (f) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${f}`)).blob())
          const c = new OffscreenCanvas(image.width, image.height).getContext("2d")
          c.drawImage(image, 0, 0)
          return c.getImageData(0, 0, image.width, image.height)
        }
        const q = document.querySelector(".first").getBoundingClientRect()
        const [left, top, right, bottom] = [q.left, q.top, q.right, Math.min(q.bottom, innerHeight)].map((v) => Math.round(v * devicePixelRatio))
        const end = await points(rest)
        let [seen, worst] = [0, 0]
        for (const f of frames) {
          const now = await points(f)
          const at = (x, y) => (y * end.width + x) * 4
          let [line, most] = [0, 0]
          for (let x = left; x < right; x++) {
            let dark = 0
            for (let y = top; y < bottom; y++) if (now.data[at(x, y)] < 60 && now.data[at(x, y) + 1] < 60) dark++
            if (dark > most) [line, most] = [x, dark]
          }
          if (now.width !== end.width || most < (bottom - top) / 3) continue
          seen++
          let wrong = 0
          for (let y = top; y < bottom; y++) for (let x = left; x < line - 8; x++) if (Math.abs(now.data[at(x, y)] - end.data[at(x, y)]) > 24) wrong++
          worst = Math.max(worst, wrong)
        }
        return { seen, worst }
      }, [frames, rest])
    }
    const go = (i) => (width < 1024 ? page.locator(".names [aria-pressed]").nth(i).click({ noWaitAfter: true }) : page.locator(".index a").nth(i).hover())

    await page.goto(`${B}/`, { waitUntil: "commit" })
    await page.waitForSelector(".first .kept", { state: "attached" })
    if (reducedMotion !== "reduce") {
      await held(1)
      // what is still on its way would come in between the two pictures: the map is a file, and so are the letters
      await page.waitForLoadState("networkidle")
      await page.evaluate(() => document.fonts.ready)
      // or the next figure would come while this one is looked at
      await page.evaluate(() => document.querySelector("[data-press=play]").click())
      const last = await picture()
      const { seen, worst } = await read(await film())
      check(`${where}: the squares move while the line reads them`, (seen > 3 && worst < 20) || `${seen} frames, ${worst} points`, true)
      const n = await changed(last, await picture())
      check(`${where}: the figure moves as its squares have come in on a load`, n < 20 || n, true)
    }
    await page.waitForLoadState("load")
    await page.waitForTimeout(700)
    const still = async (what) => check(`${where}: the first figure moves while ${what}`, await page.evaluate(() => (window.stood.length > 1 ? window.stood.join(", then ") : "still")), "still")
    await still("the page comes")
    const off = await page.evaluate(() => {
      const q = document.querySelector(".first").getBoundingClientRect()
      return Math.max(...[q.x, q.y].map((v) => Math.abs(v * devicePixelRatio - Math.round(v * devicePixelRatio))))
    })
    check(`${where}: the first figure starts between two pixels`, off < 0.05 || off, true)
    await go(2)
    await page.waitForTimeout(2200)
    const start = held(0)
    await go(0)
    await start
    const landed = await picture()
    await held(1)
    const end = await picture()
    await free()
    const rest = await picture()
    if (reducedMotion !== "reduce") {
      const n = await changed(landed, rest)
      check(`${where}: the squares land beside their place`, n < CUT || n, true)
    }
    const n = await changed(end, rest)
    check(`${where}: the figure moves as its fade ends`, n < 20 || n, true)
    // the first screen comes and the rest of the page is late: the scroll bar would come with it
    await page.goto(`${late.base}/`)
    await still("the rest of the page comes")
    await browser.close()
  }
  const late = await serve("out", 0, 'id="experience"')
  const all = SCREENS.flatMap((s) => ["no-preference", "reduce"].map((m) => [...s, m]))
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (all.length) await look(all.shift())
  }))
  late.close()
}
