import { education } from "@/data/education"
import { experiences } from "@/data/experiences"
import { projects } from "@/data/projects"
import type { ItemLink } from "@/lib/types"
import { GROUPS, detailHref, type Entry } from "@/lib/works"

/** What every page needs to know about a work, whichever data file it lives in. */
export interface Item {
  id: string
  /** the name in the index */
  label: string
  title: string
  meta: string
  summary: string
  /** beside the figure on the home page */
  brief: string
  text: string
  href: string | null
  links?: ItemLink[]
  note?: string
  tools?: string[]
}

export function item(entry: Entry): Item {
  const base = { id: entry.id, label: entry.label, href: detailHref(entry) }
  if (entry.kind === "projects") {
    const p = projects.find((x) => x.id === entry.id)
    if (p)
      return { ...base, title: p.title, meta: [p.role, p.period].filter(Boolean).join(", "), summary: p.summary, brief: p.brief, text: p.description, links: p.links, note: p.note, tools: p.technologies }
  }
  if (entry.kind === "experience") {
    const e = experiences.find((x) => x.id === entry.id)
    if (e)
      return { ...base, title: e.title, meta: `${e.company}, ${e.period}`, summary: e.summary, brief: e.brief, text: e.description, links: e.links, note: e.note }
  }
  if (entry.kind === "education") {
    const e = education.find((x) => x.id === entry.id)
    if (e)
      return { ...base, title: e.degree, meta: `${e.institution}, ${e.period}, ${e.grade}`, summary: e.summary, brief: e.description, text: e.description }
  }
  throw new Error(`lib/works.ts lists ${entry.id}, which has no entry in data/`)
}

const DEGREES: Entry[] = education.map((e) => ({ id: e.id, label: e.degree, kind: "education" }))

/** every work with a page of its own, in the order of the site */
export function pages(): Item[] {
  return GROUPS.flatMap((g) => g.entries)
    .concat(DEGREES)
    .map(item)
    .filter((i) => i.href)
}

export function degrees(): Item[] {
  return DEGREES.map(item)
}
