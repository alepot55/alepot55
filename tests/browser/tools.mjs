/**
 * The search by tool on the home page, as somebody who hires does it: a press on a tool keeps the works that use it, and nothing on the
 * page moves. `npm run browser -- tools`.
 */
const SCREENS = [
  { width: 360, height: 740, phone: true },
  { width: 820, height: 1180, phone: true },
  { width: 1280, height: 720 },
]

export async function tools({ browser, B, check }) {
  for (const { width, height, phone = false } of SCREENS) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone })
    const page = await context.newPage()
    await page.goto(`${B}/#skills`, { waitUntil: "load" })
    const tool = (name) => page.locator("#skills .tool:visible", { hasText: name }).first()
    /** the works in sight, and where the button and the end of the page are */
    const now = async (name) => ({
      works: await page.locator("#skills :is(.tools-left, thead) a:visible").evaluateAll((all) => all.map((a) => a.textContent.replace("\u00ad", ""))),
      at: await tool(name).evaluate((b) => [Math.round(b.getBoundingClientRect().top + scrollY), document.documentElement.scrollHeight]),
    })
    /** the works that go fade first, and are in sight until then: read the page when nothing in it moves */
    const still = () =>
      page.evaluate(async () => {
        const frame = () => new Promise(requestAnimationFrame)
        const moving = () => document.querySelector("[data-was]") || document.querySelector("#skills").getAnimations({ subtree: true }).length
        do {
          await frame()
          await frame()
        } while (moving())
      })
    const press = async (name) => {
      await tool(name).click()
      await still()
      return now(name)
    }
    // where the tools are cells, the ones of a single work are only words
    const [rare, count, first] = width < 1280 ? ["LLVM", 2, "Automata on the GPU"] : ["PostgreSQL", 1, "ConceptHub"]
    const all = await now(rare)
    const one = await press(rare)
    check(`${width}: ${rare} keeps ${count}`, [one.works.length, one.works[0]?.startsWith(first)], [count, true])
    if (phone) check(`${width}: the work that answers is in sight`, await page.locator("#skills .tools-left a").first().evaluate((a) => a.getBoundingClientRect().bottom < innerHeight), true)
    check(`${width}: a press moves nothing`, one.at, all.at)
    check(`${width}: a second press brings them back`, (await press(rare)).works, all.works)
    await press("LLM APIs")
    check(`${width}: "All" brings them back`, (await press("All")).works, all.works)

    await page.goto(`${B}/?tool=${rare.toLowerCase()}#skills`, { waitUntil: "load" })
    const pressed = page.locator('#skills .tool[aria-pressed="true"]:visible', { hasText: rare }).waitFor({ timeout: 10000 })
    check(`${width}: an address presses a tool`, await pressed.then(() => "pressed", (e) => e.message), "pressed")
    await still()
    check(`${width}: an address asks for a tool`, (await now(rare)).works, one.works)
    await context.close()
  }
}
