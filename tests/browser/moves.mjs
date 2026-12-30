/**
 * What is seen while one page takes the place of another. The change is held still at three moments, and `npm run browser -- moves`
 * looks at each of them.
 *
 * - Its first moment is the page that was there: nothing of it jumps, or comes over something else, as it starts to go.
 * - When the old page has gone there is paper under the bar and nothing else, but for the figure that goes along: two pages are never
 *   seen together, in the bar too.
 * - Its last moment is the page at rest: nothing is dim, hidden or of another size until the end, and then jumps.
 *
 * The two pictures of what fails are left in test-results/, and a run on GitHub keeps them.
 */
import { mkdir, writeFile } from "node:fs/promises"

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const SLAM = "/projects/slam-gaussian-splatting/"
/** a press that leaves no pointer over what it presses */
const press = (s) => (page) => page.locator(s).first().evaluate((e) => e.click())
const at = (s, block = "center") => (page) => page.locator(s).last().evaluate((e, block) => e.scrollIntoView({ block, behavior: "instant" }), block)
const plate = press(".plate > [data-on] .plate-more")
const back = (page) => page.evaluate(() => history.back())
const home = press(".site-bar a[href$='/']:not([href*='projects'])")
const index = async (page) => {
  await press(".to-index")(page)
  await wait(500)
}

/** where it starts, what is pressed, and what comes before that */
const MOVES = {
  "the map of the first screen opens": ["/", plate],
  "back to the first screen": ["/", back, plate],
  "from the map to a first screen not seen yet": ["/projects/pvsite/", home],
  "from another work to the first screen": [SLAM, home],
  "a work opens from its picture": ["/", press("#slam-gaussian-splatting h3 a"), at("#slam-gaussian-splatting")],
  "a work opens from under its name": ["/", press("#pvsite h3 a"), at("#pvsite", "start")],
  "a figure with words in it opens": ["/", press("#independent-work h3 a"), at("#independent-work")],
  "the next work opens": [SLAM, press("article:has(> .peek) h3 a"), at("article:has(> .peek)")],
  "back from the end of a page": ["/", back, async (page) => {
    await press("#foodwise h3 a")(page)
    await page.waitForURL("**/foodwise/")
    await wait(700)
    await at("article:has(> .peek)", "end")(page)
  }],
}
/** the index is a page over the page, on a phone */
const PHONE = {
  "a section from the index": ["/projects/pvsite/", press("dialog a[href*='#']"), index],
  "a work from the index": [SLAM, press("dialog a[href$='/projects/verify-cbl/']"), index],
}
const SCREENS = [
  ["wide", { width: 1704, height: 890 }, "light"],
  ["wide, dark", { width: 1280, height: 720 }, "dark"],
  // tall enough to have the contacts under the figure of the first screen, and not in the bar
  ["phone", { width: 412, height: 860 }, "light"],
  ["phone, less motion", { width: 360, height: 740 }, "light", "reduce"],
]

export async function moves({ browser, B, check }) {
  const eye = await (await browser.newContext()).newPage()
  /** how many points differ between two pictures out of a box, or in one from the colour of its first point */
  const differ = (a, b, box) =>
    eye.evaluate(async ([files, box]) => {
      const [p, q] = await Promise.all(files.map(async (f) => {
        if (!f) return null
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${f}`)).blob())
        const c = new OffscreenCanvas(image.width, image.height).getContext("2d")
        c.drawImage(image, 0, 0)
        return c.getImageData(0, 0, image.width, image.height)
      }))
      let n = 0
      for (let i = 0; i < p.data.length; i += 4) {
        const [x, y] = [(i / 4) % p.width, Math.floor(i / 4 / p.width)]
        if (box && x >= box[0] - 1 && y >= box[1] - 1 && x <= box[2] + 1 && y <= box[3] + 1) continue
        if ([0, 1, 2].some((k) => Math.abs(p.data[i + k] - (q ? q.data[i + k] : p.data[k])) > (q ? 60 : 6))) n++
      }
      return n
    }, [[a.toString("base64"), b?.toString("base64")], box])

  const same = async (what, a, b, box) => {
    const n = await differ(a, b, box)
    if (n >= 60) {
      await mkdir("test-results", { recursive: true })
      const name = `test-results/${what.replace(/\W+/g, "-")}`
      await Promise.all([writeFile(`${name}-1.png`, a), writeFile(`${name}-2.png`, b)])
    }
    check(what, n < 60 || n, true)
  }

  const look = async ([where, viewport, theme, reducedMotion], what, [from, go, before]) => {
    const phone = viewport.width < 1024
    const context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, reducedMotion })
    const page = await context.newPage()
    page.setDefaultTimeout(8000)
    await page.addInitScript((theme) => {
      localStorage.setItem("alepot55:theme", theme === "dark" ? theme : "")
      const start = document.startViewTransition.bind(document)
      document.startViewTransition = (change) => {
        const t = start(change)
        if (window.hold)
          t.ready.then(() => {
            window.held = document.getAnimations().filter((a) => a.effect.pseudoElement?.startsWith("::view-transition"))
            window.held.forEach((a) => a.pause())
          })
        return t
      }
    }, theme)
    await page.goto(B + from, { waitUntil: "networkidle" })
    // the lines that go on by themselves, and what says that it was pressed
    await page.addStyleTag({ content: ".run { visibility: hidden !important } [data-going], [data-going] * { opacity: 1 !important }" })
    if (from === "/") await press("[data-press=play]")(page)
    await wait(2000)
    await before?.(page)
    await wait(before ? 1200 : 0)
    // the scroll bar is over the edge of the page, and is of the browser
    const width = await page.evaluate(() => document.body.offsetWidth)
    const shot = (y = 0) => page.screenshot({ clip: { x: 0, y, width, height: viewport.height - y } })
    const was = await shot()
    await page.evaluate(() => (window.hold = true))
    await go(page)
    await page.waitForFunction(() => window.held)
    const to = (ms) => page.evaluate((ms) => window.held.forEach((a) => (a.currentTime = ms ?? a.effect.getComputedTiming().endTime - 0.5)), ms)

    await to(0)
    // the figure that goes along is drawn as it will be at the end, so it is not compared
    const box = await page.evaluate(() => {
      if (!("figure" in document.documentElement.dataset)) return null
      const g = getComputedStyle(document.documentElement, "::view-transition-group(figure)")
      const m = new DOMMatrix(g.transform)
      return [m.e, m.f, m.e + parseFloat(g.width) * m.a, m.f + parseFloat(g.height) * m.d]
    })
    await same(`${where}: ${what}: the page changes as it starts to go`, was, await shot(), box)

    await to(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hand"))))
    const alone = await page.evaluate(() => {
      const names = [...new Set(window.held.map((a) => a.effect.pseudoElement))]
      const seen = (p) => names.includes(p) && +getComputedStyle(document.documentElement, p).opacity > 0.02
      // what is in one of the two pages only, and is seen when there is nothing to see
      return names.filter((p) => /-(old|new)\(/.test(p) && seen(p) && !names.includes(p.includes("-old(") ? p.replace("-old(", "-new(") : p.replace("-new(", "-old(")) && !p.includes("(figure)"))
    })
    check(`${where}: ${what}: something of one page is seen with the other`, alone, [])
    const bar = await page.evaluate(() => document.querySelector(".site-bar").offsetHeight + 1)
    const cover = await page.addStyleTag({ content: "::view-transition-group(figure) { visibility: hidden }" })
    check(`${where}: ${what}: the two pages are seen together`, await differ(await shot(bar)), 0)
    await cover.evaluate((e) => e.remove())

    await to()
    const last = await shot()
    await page.evaluate(() => window.held.forEach((a) => a.finish()))
    await wait(400)
    await same(`${where}: ${what}: the page changes as it stops`, last, await shot())
    await context.close()
  }
  const jobs = SCREENS.flatMap((s) => Object.entries(s[0].startsWith("phone") ? { ...MOVES, ...PHONE } : MOVES).map(([what, move]) => [s, what, move]))
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let job; (job = jobs.shift()); ) await look(...job).catch((e) => check(`${job[0][0]}: ${job[1]}: got to the end`, e.message.split("\n")[0], ""))
  }))
  await eye.context().close()
}
