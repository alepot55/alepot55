/**
 * Going back has to return to the exact place. The types and the build cannot see when it stops doing so: `npm run browser -- navigation`.
 *
 * Three ways: with view transitions, in a browser without them, and with reduced motion, where there is a transition too, but
 * one that only fades. On a phone and on a wide screen, and also after a link to a place on the same page, which the router
 * does not see.
 */
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** the address without the prefix of the site, and how far down */
const place = (page) => page.evaluate((B) => `${location.href.slice(B.length)} ${Math.round(scrollY)}`, page.B)
const home = (page) => page.waitForFunction(() => document.querySelector("#name"))
const press = (page, selector) => page.locator(selector).first()[page.phone ? "tap" : "click"]()
/** to a work from its name on the home page, or from another link */
async function open(page, id, link = `#${id} h3 a`) {
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ behavior: "instant", block: "center" }), link)
  await wait(900)
  const left = await place(page)
  await press(page, link)
  await page.waitForFunction((id) => location.pathname.endsWith(`/${id}/`) && document.querySelector("h1#title"), id)
  await wait(1500)
  return left
}
/** a link to a place on the page. It answers with where the page was */
async function jump(page, link) {
  const left = await place(page)
  await press(page, link)
  await wait(1200)
  return left
}
async function back(page) {
  await page.goBack()
  await wait(2000)
  return place(page)
}

export async function navigation({ browser, B, check: say }) {
  const check = (mode, what, got, want) => say(`${mode} ${what}`, got, want)
  const screen = async (mode, phone) => {
    const context = await browser.newContext({
      viewport: phone ? { width: 412, height: 780 } : { width: 1440, height: 900 },
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: mode === "reduced motion" ? "reduce" : "no-preference",
    })
    const page = await context.newPage()
    Object.assign(page, { phone, B })
    page.on("pageerror", (e) => check(mode, "no errors", e.message, ""))
    if (mode === "no transitions") await page.addInitScript(() => delete Document.prototype.startViewTransition)
    page.setDefaultTimeout(8000)
    await page.goto(`${B}/`)
    await wait(1200)
    return page
  }
  // from a work and back, and two visits to the home page, each with a place of its own
  const works = async (page, mode) => {
    const first = await open(page, "agentrial")
    check(mode, "back", await back(page), first)

    await page.goForward()
    await wait(1500)
    await page.reload()
    await wait(1500)
    check(mode, "back after a reload", await back(page), first)

    await open(page, "agentrial")
    await press(page, "header.site-bar a")
    await home(page)
    await wait(1200)
    const second = await open(page, "gpufsm")
    check(mode, "back to the second home", await back(page), second)
    await back(page)
    check(mode, "back to the first home", await back(page), first)
  }

  // the same after a link to a place on the page
  const inPage = async (page, mode) => {
    const top = await jump(page, '.site-bar nav a[href="#models"]')
    const models = await open(page, "agentrial")
    check(mode, "back after a section of the bar", await back(page), models)
    check(mode, "and back to before it", await back(page), top)
    await page.goForward()
    await wait(800)
    check(mode, "and forward again", await place(page), models)

    // the same place asked for twice: the browser writes the entry again, and says nothing
    await jump(page, '.site-bar nav a[href="#projects"]')
    await jump(page, '.site-bar nav a[href="#projects"]')
    const projects = await open(page, "gpufsm")
    check(mode, "back after the same section twice", await back(page), projects)

    if (page.phone) {
      await open(page, "gpufsm")
      await jump(page, 'footer a[href="#index"]')
      const index = await open(page, "ttsem", '#index a[href$="/ttsem/"]')
      check(mode, "back to the index at the end of a page", await back(page), index)
    } else {
      await jump(page, '#projects header a[href="#ttsem"]')
      const contents = await open(page, "ttsem")
      check(mode, "back after the contents of a section", await back(page), contents)
    }
  }

  // a page never takes the place of another in one frame. With motion the figure goes with it, with less motion nothing goes anywhere
  const changes = async (page, mode, want) => {
    await page.evaluate(() => {
      const start = document.startViewTransition.bind(document)
      window.seen = []
      document.startViewTransition = (change) => {
        const t = start(change)
        t.ready.then(() => {
          const parts = document.getAnimations().map((a) => a.effect).filter((e) => e.pseudoElement?.startsWith("::view-transition"))
          // the browser moves what stays also from a place to the same place
          const moved = parts.filter((e) => !/\((root|site-bar|to-email|to-index)\)/.test(e.pseudoElement)).flatMap((e) => e.getKeyframes()).some((k) => k.transform || k.width)
          window.seen.push(moved ? "travels" : parts.some((e) => e.getKeyframes().some((k) => k.opacity)) ? "fades" : "cut")
        })
        return t
      }
    })
    const seen = () => page.evaluate(() => window.seen.splice(0).join(" "))
    // its picture is the same on both pages, and has the same shape. A different one fades
    await open(page, "slam-gaussian-splatting")
    check(mode, `a work that opens ${want}`, await seen(), want)
    await back(page)
    check(mode, `a work that closes ${want}`, await seen(), want)
    await jump(page, '.site-bar nav a[href="#skills"]')
    check(mode, "a section far away fades", await seen(), "fades")
  }

  // the bar of the browser has the colour of the page, also after React has written the tags of another one
  const colour = async (page, mode) => {
    const pair = () => page.evaluate(() => `${document.documentElement.dataset.theme} ${[...document.querySelectorAll("meta[name=theme-color]")].find((m) => !m.media || matchMedia(m.media).matches).content}`)
    const press = () => page.evaluate(() => document.querySelector("[data-press=theme]").click()).then(() => wait(600))
    await press()
    check(mode, "the colour of the bar", await pair(), "dark #000")
    await open(page, "agentrial")
    check(mode, "the colour of the bar after a link", await pair(), "dark #000")
    await back(page)
    check(mode, "the colour of the bar after a back", await pair(), "dark #000")
    await press()
    check(mode, "and after another press", await pair(), "light #EEF1EE")
  }

  // light for everybody, until the reader asks for the other one, or has an extension that darkens every page
  const themes = async (page, mode) => {
    const worn = () => page.evaluate(() => `${document.documentElement.dataset.theme} ${getComputedStyle(document.body).backgroundColor} ${getComputedStyle(document.documentElement).colorScheme}`)
    const [light, dark] = ["light rgb(238, 241, 238) light only", "dark rgb(0, 0, 0) dark"]
    await page.emulateMedia({ colorScheme: "dark" })
    await page.goto(`${B}/`)
    check(mode, "a dark system finds a light page", (await worn()).replace("only light", "light only"), light)
    await page.evaluate(() => document.querySelector("[data-press=theme]").click())
    await wait(600)
    await page.reload()
    check(mode, "who chose the dark page finds it again", await worn(), dark)
    // the stylesheets are late: what the browser paints meanwhile is dark already
    let go
    const late = new Promise((r) => (go = r))
    await page.route("**/*.css", async (r) => (await late, r.continue()))
    await page.goto(`${B}/one-page/`, { waitUntil: "commit" })
    await wait(500)
    const early = () => page.evaluate(() => [document.documentElement.dataset.theme, document.querySelector("meta[name=color-scheme]")?.content])
    check(mode, "and it is dark before its stylesheets are here", await early(), ["dark", "dark"])
    go()
    await page.waitForLoadState()
    await page.unroute("**/*.css")
    await page.evaluate(() => localStorage.setItem("alepot55:dark-reader", "on") ?? localStorage.removeItem("alepot55:theme"))
    await page.reload()
    await wait(3300)
    const press = () => page.evaluate(() => document.querySelector("[data-press=theme]").click()).then(() => wait(600))
    await press()
    await press()
    await page.reload()
    check(mode, "a dark page asked for by hand stays, when Dark Reader is gone", await worn(), dark)
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.evaluate(() => document.documentElement.setAttribute("data-darkreader-scheme", "dark"))
    await wait(100)
    check(mode, "with Dark Reader the page is dark, and the extension is asked to leave", [await worn(), await page.locator("meta[name=darkreader-lock]").count()], [dark, 1])
  }

  // a file of the next page is lost on the way: the reader still gets the page
  const weak = async (page, mode) => {
    let lost = 0
    await page.route("**/_next/static/chunks/app/projects/**", (r) => (lost++ ? r.continue() : r.abort()))
    await page.goto(`${B}/`)
    await page.locator("#pvsite").scrollIntoViewIfNeeded()
    await wait(1500)
    await page.locator('#pvsite a[href$="/projects/pvsite/"]').last().click()
    await page.waitForURL("**/projects/pvsite/", { timeout: 8000 })
    check(mode, "a page comes also when a file of it was lost", [lost > 0, (await page.locator("h1").innerText()).startsWith("pvsite")], [true, true])
  }

  const run = async (steps, mode, phone, name = mode) => {
    const page = await screen(mode, phone)
    // a page that did not come is a failure, and the others are still worth a look
    await steps(page, name).catch((e) => check(name, "got to the end", e.message.split("\n")[0], ""))
    await page.context().close()
  }
  const jobs = ["transitions", "no transitions", "reduced motion"].flatMap((mode) => [
    () => run(works, mode, true),
    () => run(inPage, mode, true, `${mode}, phone,`),
    () => run(inPage, mode, false, `${mode}, wide,`),
  ])
  jobs.push(
    () => run((page, name) => changes(page, name, "travels"), "transitions", true),
    () => run((page, name) => changes(page, name, "fades"), "reduced motion", true),
    () => run(colour, "transitions", true, "phone,"),
    () => run(themes, "transitions", false, "theme,"),
    () => run(weak, "transitions", true, "weak signal,"),
  )
  // three at a time, each in a window of its own: more would slow the transitions that are measured
  await Promise.all([0, 1, 2].map(async () => {
    while (jobs.length) await jobs.shift()()
  }))
}
