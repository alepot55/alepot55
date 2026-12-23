/**
 * Going back has to return to the exact place. `tsc` and the build cannot see when it stops doing so.
 *
 *   npm run build && mkdir -p /tmp/site && ln -sfn "$PWD/out" /tmp/site/alepot55
 *   npx serve@latest -l 3333 /tmp/site
 *   node scripts/check-navigation.js http://localhost:3333/alepot55      needs Playwright; a minute
 *
 * Three ways: with view transitions, in a browser without them, and with reduced motion.
 */
const { chromium } = require("playwright")
const B = process.argv[2] ?? "http://localhost:3333/alepot55"
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const place = (page) => page.evaluate(() => `${location.pathname} ${Math.round(scrollY)}`)
const home = (page) => page.waitForFunction(() => document.querySelector("#name"))
async function open(page, id) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: "instant" }), id)
  await wait(900)
  const left = await place(page)
  await page.locator(`#${id} h3 a`).tap()
  await page.waitForFunction(() => document.querySelector("h1#title"))
  await wait(1500)
  return left
}
async function back(page) {
  await page.goBack()
  await wait(2000)
  return place(page)
}

;(async () => {
  const browser = await chromium.launch()
  let failed = 0
  const check = (mode, what, got, want) => {
    const ok = got === want
    if (!ok) failed++
    console.log(ok ? "ok  " : "FAIL", mode, what, ok ? "" : `got ${got}, left at ${want}`)
  }
  for (const mode of ["transitions", "no transitions", "reduced motion"]) {
    const context = await browser.newContext({ viewport: { width: 412, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: mode === "reduced motion" ? "reduce" : "no-preference" })
    const page = await context.newPage()
    page.on("pageerror", (e) => check(mode, "no errors", e.message, ""))
    if (mode === "no transitions") await page.addInitScript(() => delete Document.prototype.startViewTransition)

    await page.goto(`${B}/`)
    await wait(1200)
    const first = await open(page, "agentrial")
    check(mode, "back", await back(page), first)

    await page.goForward()
    await wait(1500)
    await page.reload()
    await wait(1500)
    check(mode, "back after a reload", await back(page), first)

    // two visits to the home page, each with a place of its own
    await open(page, "agentrial")
    await page.locator("header.site-bar a").first().tap()
    await home(page)
    await wait(1200)
    const second = await open(page, "gpufsm")
    check(mode, "back to the second home", await back(page), second)
    await back(page)
    check(mode, "back to the first home", await back(page), first)
    await context.close()
  }
  await browser.close()
  process.exit(failed ? 1 : 0)
})()
