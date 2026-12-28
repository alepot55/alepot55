/**
 * The address of the site, whole, for canonical links and link previews. The same pages are also at alepot55.github.io/alepot55,
 * which is the address printed on the CVs.
 */
export const siteUrl = "https://alessandropotenza.com"

/** The same page as text, for who reads it with a program: /projects/pvsite/ is at /projects/pvsite.md. Written by scripts/markdown.mjs. */
export const markdownOf = (href: string) => `${siteUrl}${href === "/" ? "/index" : href.replace(/\/$/, "")}.md`

/** the path the site is served under, for assets that do not go through Next */
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/** where the browser keeps the page that was asked for, in case a part of it does not arrive: app/global-error.tsx */
export const GOING = "alepot55:going"

/** The picture a chat or a feed shows next to a link. Drawn by scripts/profile/site.py. */
export const preview = {
  url: `${siteUrl}/preview.png`,
  width: 1200,
  height: 630,
  alt: "The icon of the site and its address, alessandropotenza.com",
}

/** names of two words or more: the second half alone at the start of a line is not a name */
const NAMES = /\b(?:BCG X|RTX (?:PRO )?\d+|Claude 3 Haiku|Computer Science|and Engineering)/g

/** Keep a number on the same line as its unit, and a name in one piece. */
export function glue(text: string) {
  return text
    .replace(/(\d) (?=(?:cm|m|ms|km|MB|GB|hours|days|steps|seconds|milliseconds|percent|times|x \d+)\b)/g, "$1\u00a0")
    .replace(/\bx (?=\d)/g, "x\u00a0")
    .replace(NAMES, (name) => name.replace(/ /g, "\u00a0"))
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** "2026-07-02" as "2 July", or "2 Jul". Intl does the same, 100 times slower on the lists of patches. */
export function day(iso: string, short?: boolean) {
  const month = MONTHS[Number(iso.slice(5, 7)) - 1]
  return `${Number(iso.slice(8, 10))} ${short ? month.slice(0, 3) : month}`
}

/** 14235 as "14,235" */
export const commas = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",")

/** the picture that opens a page is asked for at once, any other when it comes near */
export const FIRST = { fetchPriority: "high" } as const
export const LAZY = { loading: "lazy", decoding: "async" } as const
