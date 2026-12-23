import { hasContent, type Kind } from "@/lib/content-utils"

/**
 * The order of the site: systems for clients first, then agents and models, then compilers. The home
 * page, the bar, the index and the previous and next links read this list. In a section the works that
 * take a whole row come first.
 */
export interface Entry {
  /** id in the data file, and the anchor on the home page */
  id: string
  /** the name in the index */
  label: string
  kind: Kind
  /** takes the whole row, words at the left and figure at the right. The others go two to four to a row. */
  lead?: boolean
}

export interface Group {
  /** also the anchor of the section: these are printed on CVs, do not rename */
  id: string
  label: string
  /** the name in the bar */
  short: string
  entries: Entry[]
}

export const GROUPS: Group[] = [
  {
    id: "experience",
    label: "Client work",
    short: "Client work",
    entries: [
      { id: "bcg-x", label: "BCG X", kind: "experience", lead: true },
      { id: "pvsite", label: "pvsite", kind: "projects", lead: true },
      { id: "energy-forecast", label: "Energy Forecast IT", kind: "projects", lead: true },
    ],
  },
  {
    id: "models",
    label: "Agents and models",
    short: "Agents",
    entries: [
      { id: "agentrial", label: "agentrial", kind: "projects", lead: true },
      { id: "perivallon-thesis", label: "Landfills from a satellite", kind: "projects", lead: true },
      { id: "slam-gaussian-splatting", label: "SplatSLAM", kind: "projects", lead: true },
      { id: "verify-cbl", label: "Verify-CBL", kind: "projects" },
      { id: "flash-sae", label: "Flash-SAE", kind: "projects" },
      { id: "flash-reasoning", label: "Flash-Reasoning", kind: "projects" },
      { id: "atlas-mm", label: "atlas-mm", kind: "projects" },
    ],
  },
  {
    id: "projects",
    label: "GPU compilers",
    short: "Compilers",
    entries: [
      { id: "gpufsm", label: "Automata on the GPU", kind: "projects", lead: true },
      { id: "upstream-compilers", label: "Compiler patches", kind: "projects", lead: true },
      { id: "torch-compile-bug", label: "One bug in PyTorch", kind: "projects" },
      { id: "ttsem", label: "ttsem", kind: "projects" },
    ],
  },
  {
    id: "teaching",
    label: "Teaching",
    short: "Teaching",
    entries: [
      { id: "independent-work", label: "Teaching", kind: "experience" },
      { id: "book-author", label: "Computer science manual", kind: "experience" },
    ],
  },
  {
    id: "earlier",
    label: "Earlier work",
    short: "Earlier",
    entries: [
      { id: "chessboard-js", label: "Chessboard.js", kind: "projects" },
      { id: "foodwise", label: "Foodwise", kind: "projects" },
      { id: "concepthub-ai", label: "ConceptHub", kind: "projects" },
      { id: "music-genre-classification", label: "Music genres", kind: "projects" },
    ],
  },
]

/** the sections after the works. Their anchors are on CVs too. */
export const STUDY = { id: "education", label: "Study", short: "Study" }
export const PRIZES = { id: "achievements", label: "Paper and prizes", short: "Paper" }
export const TOOLS = { id: "skills", label: "Tools", short: "Tools" }

/** the detail page of an entry, or null when it has no write-up */
export function detailHref(entry: Entry): string | null {
  return hasContent(entry.kind, entry.id) ? `/${entry.kind}/${entry.id}/` : null
}

export interface IndexGroup {
  id: string
  label: string
  short: string
  entries: { id: string; label: string; href: string }[]
}

export function indexGroups(): IndexGroup[] {
  return GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    short: g.short,
    entries: g.entries.map((e) => ({ id: e.id, label: e.label, href: detailHref(e) ?? `/#${e.id}` })),
  }))
}
