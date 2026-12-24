/**
 * Every page, at five widths: nothing fails to arrive, nothing is written in the console, nothing sticks out at the side, every link
 * and every anchor leads somewhere, and axe finds nothing. `npm run browser -- pages`.
 */
import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"

const axe = await readFile(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8")
const SCREENS = [
  { width: 360, height: 740, phone: true, scheme: "dark" },
  { width: 412, height: 860, phone: true, scheme: "light", audit: true },
  { width: 820, height: 1180, phone: true, scheme: "light" },
  { width: 1280, height: 720, scheme: "dark", audit: true },
  { width: 1704, height: 946, scheme: "light" },
]

export async function pages({ browser, B, check }) {
  const map = await (await fetch(`${B}/sitemap.xml`)).text()
  const root = map.match(/<loc>([^<]+?)\/<\/loc>/)[1]
  const addresses = [...map.matchAll(/<loc>([^<]+)</g)].map((m) => m[1].slice(root.length)).concat("/play/", "/no-such-page/")
  const links = new Map()
  const anchors = new Map()

  const look = async (address, screen) => {
    const { width, height, phone = false, scheme, audit } = screen
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: scheme })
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
}
