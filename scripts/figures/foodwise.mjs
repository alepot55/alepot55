/**
 * What the site shows of Foodwise, taken from the app itself on its example kitchen: the screens in public/media, and in
 * data/figures/kitchen.json what its plan does with the food that expires within the week.
 *
 *   node scripts/figures/foodwise.mjs CLONE [ADDRESS]
 *
 * CLONE is the repository foodwise.github.io after `npm ci`. ADDRESS is where the app runs, by itself the public one. It needs cwebp.
 * The day is held still, so that a second run gives the same names of days.
 */
import { execFileSync } from "node:child_process"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { chromium } from "playwright"

const [clone, address = "https://alepot55.github.io/foodwise.github.io/"] = process.argv.slice(2)
const TODAY = "2026-12-28"

const lib = (file) => import(join(resolve(clone), "src/lib", file))
const { sample } = await lib("store.js")
const { addDays, followPlan, planKitchen } = await lib("kitchen.js")
const { foodOf } = await lib("foods.js")
const { pantry } = sample(TODAY)
const { left } = followPlan(planKitchen(pantry, TODAY), pantry, TODAY)
const soon = pantry.filter((i) => i.expires <= addDays(TODAY, 6)).sort((a, b) => a.expires.localeCompare(b.expires))
const foods = soon.map((i) => [foodOf(i.food).name[0], i.uses, left.find((l) => l.id === i.id)?.uses ?? 0])
writeFileSync("data/figures/kitchen.json", JSON.stringify({ foods }) + "\n")

const folder = mkdtempSync(join(tmpdir(), "foodwise-"))
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "light", locale: "en-GB" })
const page = await context.newPage()
const shoot = async (name) => {
  await page.waitForTimeout(700)
  const png = join(folder, `${name}.png`)
  await page.screenshot({ path: png })
  for (const [width, end] of name === "home" ? [[600, ""]] : [[600, ""], [360, "-360"]]) execFileSync("cwebp", ["-quiet", "-q", "74", "-resize", String(width), String(Math.round((width * 1298) / 600)), png, "-o", `public/media/foodwise-${name}${end}.webp`])
}
await page.clock.setFixedTime(new Date(`${TODAY}T09:00:00Z`))
await page.goto(address)
await shoot("home")
await page.getByRole("button", { name: "Try an example kitchen" }).first().click()
await page.goto(`${address}#plan`)
await page.getByRole("button", { name: "Plan the week" }).click()
// a new page has no message at the foot of it
await page.reload()
for (const [name, place] of [["cook", "today"], ["pantry", "pantry"], ["plan", "plan"], ["shop", "shop"]]) {
  await page.goto(`${address}#${place}`)
  await shoot(name)
}
await browser.close()
