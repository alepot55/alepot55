/** the characters from space to tilde in the narrow semibold of the site, in hundredths of an em: read from app/fonts/Archivo-Variable.woff2 */
const WIDTHS =
  "16 27 39 52 45 82 62 22 35 35 39 56 25 29 25 28 50 47 50 50 49 50 50 47 49 49 28 28 56 56 56 51 84 59 59 61 62 56 50 66 62 25 50 60 48 75 62 66 57 66 61 56 53 61 57 82 58 58 55 33 28 33 56 43 18 48 50 47 50 48 27 49 50 22 22 47 22 74 50 50 50 50 31 45 27 50 44 66 46 44 43 37 22 37 56"
    .split(" ")
    .map(Number)

/** the tracking of a large name: .work-name in app/styles/work-page.css */
const TRACKING = -2.8

/** How wide a name is on one line, in em. The stylesheet makes it as large as its row lets it be. */
export function ems(text: string) {
  const width = [...text].reduce((n, c) => n + (WIDTHS[c.charCodeAt(0) - 32] ?? 50) + TRACKING, 0)
  return Math.ceil(width) / 100
}

/** the words of a write-up, without its addresses, its marks and the names of its figures */
export function words(markdown: string) {
  return markdown
    .replace(/^::.*$/gm, "")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/[|#`*\[\]]|-{3,}/g, " ")
    .split(/\s+/)
    .filter(Boolean).length
}
