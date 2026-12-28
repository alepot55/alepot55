/**
 * Every page, at five widths: nothing fails to arrive, nothing is written in the console, nothing sticks out at the side, every link
 * and every anchor leads somewhere, no figure covers the list of the sections, and axe finds nothing. The page to print is one sheet.
 * `npm run browser -- pages`.
 */
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"

const axe = await readFile(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8")
const SCREENS = [
  { width: 360, height: 740, phone: true, theme: "dark" },
  { width: 412, height: 860, phone: true, theme: "light", audit: true },
  { width: 820, height: 1180, phone: true, theme: "light" },
  { width: 1280, height: 720, theme: "dark", audit: true },
  { width: 1704, height: 946, theme: "light" },
]

/** the system asks for the other one: only the reader decides */
const dressed = (theme) => ({ colorScheme: theme === "dark" ? "light" : "dark" })
const chosen = (context, theme) => context.addInitScript((theme) => theme === "dark" && localStorage.setItem("alepot55:theme", theme), theme)

export async function pages({ browser, B, check }) {
  const map = await (await fetch(`${B}/sitemap.xml`)).text()
  const root = map.match(/<loc>([^<]+?)\/<\/loc>/)[1]
  const addresses = [...map.matchAll(/<loc>([^<]+)</g)].map((m) => m[1].slice(root.length)).concat("/one-page/", "/play/", "/no-such-page/")
  const links = new Map()
  const anchors = new Map()

  const look = async (address, screen) => {
    const { width, height, phone = false, theme, audit } = screen
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, ...dressed(theme) })
    await chosen(context, theme)
    const page = await context.newPage()
    const wrong = []
    const lost = address === "/no-such-page/"
    page.on("response", (r) => r.status() >= 400 && !(lost && r.url().endsWith(address)) && wrong.push(`${r.status()} ${r.url()}`))
    page.on("pageerror", (e) => wrong.push(e.message))
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && !(lost && /404/.test(m.text())) && wrong.push(m.text().slice(0, 200)))
    await page.goto(B + address, { waitUntil: "load" })
    // down to the end, so that every figure has been in sight
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
        scrollTo({ top: y, behavior: "instant" })
        await new Promise((r) => setTimeout(r, 40))
      }
    })
    await page.waitForLoadState("networkidle")
    // the opening figure must not come down over the list of the sections, which in a low window is under it
    const over = await page.evaluate(async () => {
      const [figure, list] = [".opening-figure", ".contents"].map((s) => document.querySelector(s))
      let most = 0
      for (let y = 0; figure && list && y < 1200; y += 60) {
        scrollTo({ top: y, behavior: "instant" })
        await new Promise(requestAnimationFrame)
        const [f, l] = [figure, list].map((e) => e.getBoundingClientRect())
        if (f.left < l.right && l.left < f.right) most = Math.max(most, Math.min(f.bottom, l.bottom) - Math.max(f.top, l.top))
      }
      return Math.round(most)
    })
    if (over > 0) wrong.push(`the figure covers ${over}px of the list of the sections`)
    const out = await page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement
      if (scrollWidth <= clientWidth) return ""
      const past = [...document.body.querySelectorAll("*")].map((e) => [e, e.getBoundingClientRect().right]).filter(([, right]) => right > clientWidth)
      const names = past.slice(-3).map(([e, right]) => `${e.tagName.toLowerCase()}.${e.getAttribute("class")} "${e.textContent.slice(0, 40)}" to ${Math.round(right)}`)
      return `${scrollWidth - clientWidth}px wider than the screen: ${names.join(", ")}`
    })
    if (out) wrong.push(out)
    if (audit) {
      for (const href of await page.$$eval("a[href]", (all) => all.map((a) => a.href))) if (href.startsWith(B)) links.set(href, address)
      anchors.set(address, new Set(await page.$$eval("[id]", (all) => all.map((e) => e.id))))
      await page.evaluate(axe)
      const found = await page.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }))
      for (const v of found.violations) wrong.push(`${v.id}: ${v.nodes.length} times, first ${v.nodes[0].target.join(" ")}`)
    }
    check(`${address} at ${width}`, wrong.join("\n     "), "")
    await context.close()
  }

  const jobs = addresses.flatMap((a) => SCREENS.map((s) => () => look(a, s).catch((e) => check(`${a} at ${s.width}`, e.message.split("\n")[0], ""))))
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (jobs.length) await jobs.shift()()
  }))

  const answers = async (href) => {
    const { pathname, hash } = new URL(href)
    const there = anchors.get(pathname.slice(new URL(B).pathname.replace(/\/$/, "").length))
    // it is not a page: a film, a picture
    if (!there) return (await fetch(href, { method: "HEAD" })).ok
    // a game on the board of /play/ is written in its address
    return !hash || pathname.endsWith("/play/") || there.has(hash.slice(1))
  }
  const dead = []
  for (const link of links) if (!(await answers(link[0]))) dead.push(link)
  check(`${links.size} links between the pages`, dead.map(([href, from]) => `${href} on ${from}`).join("\n     "), "")

  // the same pages as text: each says where its own is, and it has every heading of the page. The first screen of the home page
  // repeats works that are named further down
  for (const address of addresses.filter((a) => anchors.has(a) && !/one-page|play|no-such/.test(a))) {
    const html = await (await fetch(B + address)).text()
    const file = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/)?.[1].slice(root.length)
    const answer = await fetch(`${B}${file}`)
    const text = answer.ok ? await answer.text() : ""
    const headings = address === "/" ? [] : [...html.matchAll(/<h2[ >].*?<\/h2>/g)].map(([h]) => h.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/\u00a0/g, " ").trim())
    const plain = text.replace(/`/g, "")
    check(`${address} as text, ${file}`, answer.ok ? headings.filter((h) => !plain.includes(h)) : answer.status, [])
  }
  for (const file of ["/llms.txt", "/llms-full.txt"]) check(file, (await fetch(B + file)).ok)

  // the work at the end of a page opens from its figure too: its name covers the whole of it
  for (const { width, height } of [SCREENS[1], SCREENS[4]]) {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto(`${B}/projects/pvsite/`, { waitUntil: "networkidle" })
    const figure = page.locator("article > .peek").last()
    await figure.scrollIntoViewIfNeeded()
    const under = await figure.evaluate((f) => {
      const { left, top, width, height } = f.getBoundingClientRect()
      return document.elementFromPoint(left + width / 2, Math.min(top + height / 2, innerHeight - 9))?.closest("a")?.pathname
    })
    check(`${width}: the figure of the next work opens it`, under, new URL(await page.locator("article:has(> .peek) h3 a").last().evaluate((a) => a.href)).pathname)
    await page.close()
  }

  // printed from a phone or a wide screen, by day or at night, it is one sheet.
  for (const { width, height, theme } of [SCREENS[0], SCREENS[4]]) {
    const page = await browser.newPage({ viewport: { width, height }, ...dressed(theme) })
    await chosen(page, theme)
    await page.goto(`${B}/one-page/`, { waitUntil: "networkidle" })
    for (const format of ["A4", "Letter"]) check(`sheets of ${format} from a screen of ${width}`, sheets(await page.pdf({ format })), 1)
    await page.close()
  }
}

/** the sheets of a PDF: each is an object of its own, in plain letters */
const sheets = (pdf) => pdf.toString("latin1").match(/\/Type\s*\/Page\b/g).length
