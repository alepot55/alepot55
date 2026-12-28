/**
 * Puts the script of the theme (lib/theme.ts) before the stylesheets, in every page of out/. `npm run build` runs it.
 *
 * Next writes the stylesheets first, and a script that is written in the page waits for the ones above it. On a slow line the
 * page was white all that time, for a reader who had asked for the dark one.
 */
import { readdir, readFile, writeFile } from "node:fs/promises"

const SCRIPT = /<script id="theme">.*?<\/script>/s
/** the charset has to be in the first 1024 bytes, so what goes in front goes after it */
const START = /<head><meta charSet="utf-8"\/>/

const pages = (await readdir("out", { recursive: true })).filter((f) => f.endsWith(".html"))
await Promise.all(pages.map(async (file) => {
  const html = await readFile(`out/${file}`, "utf8")
  const [script] = html.match(SCRIPT) ?? []
  if (!script || !START.test(html)) throw new Error(`${file}: no script of the theme, or no <head> as it was`)
  await writeFile(`out/${file}`, html.replace(SCRIPT, "").replace(START, (start) => start + script))
}))
console.log(`${pages.length} pages know their theme before their stylesheets`)
