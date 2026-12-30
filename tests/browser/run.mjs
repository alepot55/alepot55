/**
 * What only a browser can tell, on the build in out/.
 *
 *   npm run browser                          all of it, two minutes
 *   npm run browser -- pages play            a part of it
 *   npm run browser -- --base http://…       on a site that is already served
 */
import { chromium } from "playwright"
import { moves } from "./moves.mjs"
import { navigation } from "./navigation.mjs"
import { pages } from "./pages.mjs"
import { plate } from "./plate.mjs"
import { play } from "./play.mjs"
import { serve } from "./serve.mjs"
import { tools } from "./tools.mjs"
import { weight } from "./weight.mjs"

const SUITES = { pages, navigation, moves, plate, play, tools, weight }
const given = process.argv.slice(2)
const at = given.indexOf("--base")
const [, base] = at < 0 ? [] : given.splice(at, 2)
const wrong = given.filter((n) => !(n in SUITES))
if (wrong.length) throw new Error(`no suite called ${wrong.join(", ")}: there are ${Object.keys(SUITES).join(", ")}`)

const site = base ? { base: base.replace(/\/$/, ""), close() {} } : await serve()
// letters without coloured edges: a browser takes the colour away while a page fades, and `moves` would see each letter change
const browser = await chromium.launch({ args: ["--disable-lcd-text"] })
let failed = 0
let passed = 0
for (const name of given.length ? given : Object.keys(SUITES)) {
  const check = (what, got, want = true) => {
    const ok = JSON.stringify(got) === JSON.stringify(want)
    ok ? passed++ : failed++
    if (!ok) console.log(`FAIL ${name}: ${what}\n     ${typeof got === "string" ? got : JSON.stringify(got)}${want === "" ? "" : `, and not ${JSON.stringify(want)}`}`)
  }
  const from = Date.now()
  const before = passed
  await SUITES[name]({ browser, B: site.base, check })
  console.log(`${name}: ${passed - before} passed in ${Math.round((Date.now() - from) / 1000)} seconds`)
}
await browser.close()
site.close()
console.log(failed ? `${failed} failed` : "all passed")
process.exit(failed ? 1 : 0)
