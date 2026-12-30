/**
 * The build in out/, as GitHub Pages gives it: compressed, under the prefix it was built with, and 404.html for a wrong address. With
 * `cut`, a page stops at those words for half a second, and the letters come in the meantime, as on a slow line.
 */
import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"
import { gzipSync } from "node:zlib"

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".mp4": "video/mp4", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8" }
const PACKED = /html|javascript|css|json|svg|xml|plain|markdown/

export async function serve(folder = "out", port = 0, cut) {
  const prefix = (await readFile(join(folder, "index.html"), "utf8")).match(/(?:src|href)="(\/[^"]*?)?\/_next\//)?.[1] ?? ""
  const kept = new Map()
  const file = async (path) => {
    if (!kept.has(path)) {
      const body = await readFile(join(folder, path)).catch(() => null)
      kept.set(path, body && { body, packed: PACKED.test(TYPES[extname(path)]) ? gzipSync(body) : null })
    }
    return kept.get(path)
  }
  const server = createServer(async (request, response) => {
    let path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname))
    path = path.startsWith(prefix) ? path.slice(prefix.length) : "/404.html"
    if (path.endsWith("/")) path += "index.html"
    else if (!extname(path) && (await file(`${path}/index.html`))) return response.writeHead(301, { location: `${prefix}${path}/` }).end()
    const found = await file(path)
    const { body, packed } = found ?? (await file("/404.html"))
    const type = TYPES[found ? extname(path) : ".html"] ?? "application/octet-stream"
    const head = { "content-type": type, "accept-ranges": "bytes", "cache-control": "max-age=600" }
    const stop = cut && type.startsWith("text/html") ? body.indexOf(cut) : -1
    if (stop > 0) {
      response.writeHead(200, head).write(body.subarray(0, stop))
      return setTimeout(() => response.end(body.subarray(stop)), 500)
    }
    if (cut && type.startsWith("font")) await new Promise((r) => setTimeout(r, 250))
    // a video asks for a part of itself
    const [, from, to] = request.headers.range?.match(/bytes=(\d+)-(\d*)/) ?? []
    if (found && from !== undefined) {
      const end = to ? Math.min(+to, body.length - 1) : body.length - 1
      return response.writeHead(206, { ...head, "content-range": `bytes ${from}-${end}/${body.length}` }).end(body.subarray(+from, end + 1))
    }
    response.writeHead(found ? 200 : 404, { ...head, ...(packed && { "content-encoding": "gzip" }) }).end(packed ?? body)
  })
  await new Promise((done) => server.listen(port, done))
  return { base: `http://localhost:${server.address().port}${prefix}`, close: () => server.close() }
}
