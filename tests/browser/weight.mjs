/**
 * What a phone downloads before any scroll, compressed: words, styles, scripts, letters and the first figure. A page over the limit
 * has a picture that is not lazy or data that is written in the page twice. `npm run browser -- weight`.
 */
const LIMIT = 360

export async function weight({ browser, B, check }) {
  const map = await (await fetch(`${B}/sitemap.xml`)).text()
  const root = map.match(/<loc>([^<]+?)\/<\/loc>/)[1]
  const pages = [...map.matchAll(/<loc>([^<]+)</g)].map((m) => m[1].slice(root.length))
  const found = []
  const weigh = async (address) => {
    const context = await browser.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true })
    const page = await context.newPage()
    const files = []
    page.on("requestfinished", (r) => files.push(r.sizes().then((s) => [Math.max(0, s.responseBodySize), r.url().split("/").pop() || "the page"])))
    await page.goto(B + address, { waitUntil: "networkidle" })
    const sizes = (await Promise.all(files)).sort((a, b) => b[0] - a[0])
    const all = Math.round(sizes.reduce((n, [size]) => n + size, 0) / 1000)
    found.push([all, address])
    const most = sizes.slice(0, 4).map(([size, name]) => `${Math.round(size / 1000)} ${name}`).join(", ")
    check(`${address} weighs ${all} KB, and the limit is ${LIMIT}`, all > LIMIT ? most : "", "")
    await context.close()
  }
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (pages.length) await weigh(pages.shift())
  }))
  const [first, last] = [found.sort((a, b) => a[0] - b[0])[0], found.at(-1)]
  console.log(`     from ${first[0]} KB on ${first[1]} to ${last[0]} on ${last[1]}, and ${found.find(([, a]) => a === "/")?.[0]} on the first page`)
  if (process.env.ALL) for (const [kb, address] of found) console.log(`     ${kb} ${address}`)
}
