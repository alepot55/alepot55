import { hasContent } from "@/lib/content-utils"

/**
 * The order of the whole site, once. The home page, the index beside it and the previous and next
 * links of the detail pages all read this list, so they cannot disagree.
 *
 * Works are ordered by weight: what took longest and was checked by most people comes first.
 */
export interface Entry {
  /** id in the data file, and the anchor on the home page */
  id: string
  /** the name in the index: short, and enough to find it again */
  label: string
  kind: "projects" | "experience" | "education" | "none"
  /** takes half the column, next to its neighbour. Halves come in pairs. */
  half?: boolean
  /** a tall figure: the caption sits beside it */
  aside?: boolean
}

export interface Group {
  /** also the anchor of the section, kept from the first version of the site */
  id: string
  label: string
  entries: Entry[]
}

export const GROUPS: Group[] = [
  {
    id: "projects",
    label: "GPU compilers",
    entries: [
      { id: "gpufsm", label: "Automata on the GPU", kind: "projects" },
      { id: "upstream-compilers", label: "LLVM, Triton, PyTorch patches", kind: "projects" },
      { id: "ttsem", label: "ttsem", kind: "projects" },
      { id: "flash-sae", label: "Flash-SAE", kind: "projects", half: true },
      { id: "flash-reasoning", label: "Flash-Reasoning", kind: "projects", half: true },
    ],
  },
  {
    id: "experience",
    label: "Client work and teaching",
    entries: [
      { id: "bcg-x", label: "BCG X", kind: "experience" },
      { id: "pvsite", label: "pvsite, land for solar", kind: "projects" },
      { id: "energy-forecast", label: "Energy Forecast IT", kind: "projects", aside: true },
      { id: "independent-work", label: "Teaching", kind: "experience", half: true },
      { id: "book-author", label: "Computer science manual", kind: "experience", half: true },
    ],
  },
  {
    id: "models",
    label: "Models and proofs",
    entries: [
      { id: "perivallon-thesis", label: "Landfills from a satellite", kind: "projects" },
      { id: "slam-gaussian-splatting", label: "SplatSLAM", kind: "projects" },
      { id: "atlas-mm", label: "atlas-mm, market makers", kind: "projects" },
      { id: "agentrial", label: "agentrial", kind: "projects", half: true },
      { id: "verify-cbl", label: "Verify-CBL", kind: "projects", half: true },
      { id: "music-genre-classification", label: "Music genres", kind: "projects", aside: true },
    ],
  },
  {
    id: "web",
    label: "For the web",
    entries: [
      { id: "chessboard-js", label: "Chessboard.js", kind: "projects" },
      { id: "foodwise", label: "Foodwise", kind: "projects", half: true },
      { id: "concepthub-ai", label: "ConceptHub", kind: "projects", half: true },
    ],
  },
  {
    id: "study",
    label: "Study",
    entries: [
      { id: "education", label: "Degrees", kind: "none" },
      { id: "achievements", label: "Prizes", kind: "none" },
      { id: "skills", label: "Tools", kind: "none" },
    ],
  },
]

/** the detail page of an entry, or null when it has no write-up */
export function detailHref(entry: Entry): string | null {
  if (entry.kind === "none") return null
  return hasContent(entry.kind, entry.id) ? `/${entry.kind}/${entry.id}/` : null
}

export interface IndexGroup {
  label: string
  entries: { id: string; label: string; href: string | null }[]
}

export function indexGroups(): IndexGroup[] {
  return GROUPS.map((g) => ({
    label: g.label,
    entries: g.entries.map((e) => ({ id: e.id, label: e.label, href: detailHref(e) })),
  }))
}
