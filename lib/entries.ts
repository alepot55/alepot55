import { education } from "@/data/education"
import { experiences } from "@/data/experiences"
import { projects } from "@/data/projects"
import type { Highlight, ItemLink } from "@/lib/constants"
import { GROUPS, detailHref, type Entry } from "@/lib/works"

/** What every page needs to know about a work, whichever data file it lives in. */
export interface Item {
  id: string
  title: string
  meta: string
  summary: string
  text: string
  href: string | null
  highlights?: Highlight[]
  links?: ItemLink[]
  tools?: string[]
}

export function item(entry: Entry): Item {
  const base = { id: entry.id, href: detailHref(entry) }
  if (entry.kind === "projects") {
    const p = projects.find((x) => x.id === entry.id)
    if (p)
      return { ...base, title: p.title, meta: p.period, summary: p.summary, text: p.description, highlights: p.highlights, links: p.links, tools: p.technologies }
  }
  if (entry.kind === "experience") {
    const e = experiences.find((x) => x.id === entry.id)
    if (e)
      return { ...base, title: e.title, meta: `${e.company}, ${e.period}`, summary: e.summary, text: e.description, highlights: e.highlights, links: e.links }
  }
  if (entry.kind === "education") {
    const e = education.find((x) => x.id === entry.id)
    if (e)
      return { ...base, title: e.degree, meta: `${e.institution}, ${e.period}`, summary: e.summary, text: e.description, highlights: e.highlights, links: e.links }
  }
  throw new Error(`lib/works.ts lists ${entry.id}, which has no entry in data/`)
}

const DEGREES: Entry[] = education.map((e) => ({ id: e.id, label: e.degree, kind: "education" }))

/** every work with a page of its own, in the order of the site */
export function pages(): Item[] {
  return GROUPS.flatMap((g) => g.entries)
    .filter((e) => e.kind !== "none")
    .concat(DEGREES)
    .map(item)
    .filter((i) => i.href)
}

export function degrees(): Item[] {
  return DEGREES.map(item)
}
