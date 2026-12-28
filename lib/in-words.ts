const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", nbsp: " " }
const plain = (text: string) => text.replace(/&(amp|lt|gt|quot|#x27|nbsp);/g, (_, e: string) => ENTITIES[e]).replace(/\u00a0/g, " ")

const VOID = /^(?:area|br|hr|img|input|link|meta|source|wbr)$/
const LINE = /^(?:div|p|li|ul|ol|dl|dt|dd|figure|figcaption|section|tr|h\d|br|table|pre)$/
/** what is pressed says nothing of the work */
const SILENT = /^(?:button|select|input|script|style|label|video)$/

/**
 * A piece of a page of this site as a screen reader says it, one string for each line: a picture is its label, what is hidden from a screen
 * reader is not there, a link keeps its address, and the colours are those of
 * the day. It reads what React writes, where every tag is closed and no attribute has a ">".
 */
export function inWords(html: string): string[] {
  const lines = [""]
  const open: { tag: string; silent: boolean; href?: string; from?: number }[] = []
  const add = (text: string) => (lines[lines.length - 1] += text)
  for (const [token, close, tag, attributes = ""] of Array.from(html.replace(/<!--[^]*?-->/g, "").matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+/g))) {
    const silent = open.some((o) => o.silent)
    if (!tag) {
      if (!silent) add(plain(token))
      continue
    }
    if (close) {
      const at = open.map((o) => o.tag).lastIndexOf(tag)
      // the end of something that began before this piece
      if (at < 0) break
      const [{ href, from = 0 }] = open.splice(at)
      if (href && !silent) {
        const said = lines[lines.length - 1].slice(from).trim()
        if (said) lines[lines.length - 1] = `${lines[lines.length - 1].slice(0, from)}[${said}](${href})`
      }
    }
    const of = (name: string) => attributes.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
    // a link that is a row of a figure
    if (LINE.test(tag) || (tag === "a" && /(?:^|\s)block(?:\s|$)/.test(of("class") ?? ""))) lines.push("")
    else if (tag === "span") add(" ")
    if (close || VOID.test(tag)) continue
    const label = of("aria-label")
    const picture = of("role") === "img" || tag === "svg"
    const hidden = silent || of("aria-hidden") === "true" || SILENT.test(tag) || /\bby-night\b/.test(of("class") ?? "")
    if (label && !hidden && tag !== "a") lines.push(plain(label), "")
    open.push({ tag, silent: hidden || picture, href: tag === "a" && !hidden ? of("href") : undefined, from: lines[lines.length - 1].length })
  }
  const said = lines.map((l) => l.replace(/\s+/g, " ").replace(/ ([,.:;)%])/g, "$1").trim()).filter(Boolean)
  return said.filter((l, i) => l !== said[i - 1])
}
