/** The address the site is published at. Canonical links and link previews need it whole. */
export const siteUrl = "https://alepot55.github.io/alepot55"

/** the path the site is served under, for assets that do not go through Next */
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/** The picture a chat or a feed shows next to a link. Drawn by scripts/profile/site.py. */
export const preview = {
  url: `${siteUrl}/preview.png`,
  width: 1200,
  height: 630,
  alt: "Alessandro Potenza, Forward Deployed AI Engineer, BCG X, Milan. Where a solar plant may go, from pvsite, independent work: a map of the province of Viterbo, with the land left by the law and its constraints in green",
}

/** The same picture without a work, for the page of BCG X: the map is of independent work. */
export const person = { ...preview, url: `${siteUrl}/preview-person.png`, alt: "Alessandro Potenza, Forward Deployed AI Engineer, BCG X, Milan" }

/** Keep a number on the same line as its unit, and a name in one piece. */
export function glue(text: string) {
  return text.replace(/(\d) (?=(?:cm|m|ms|km|MB|GB|percent|times|x \d+)\b)/g, "$1\u00a0").replace(/\bx (?=\d)/g, "x\u00a0").replace(/BCG X/g, "BCG\u00a0X")
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** "2026-07-02" as "2 July", or "2 Jul". Intl does the same, 100 times slower on the lists of patches. */
export function day(iso: string, short?: boolean) {
  const month = MONTHS[Number(iso.slice(5, 7)) - 1]
  return `${Number(iso.slice(8, 10))} ${short ? month.slice(0, 3) : month}`
}

/** 14235 as "14,235" */
export const commas = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",")

/** the picture that opens a page is asked for at once, any other when it comes near. React 18 wants the attribute in lowercase. */
export const FIRST = { fetchpriority: "high" } as Record<string, string>
export const LAZY = { loading: "lazy", decoding: "async" } as const
