import bsc from "@/app/education/bsc-computer-engineering/facts"
import msc from "@/app/education/msc-computer-engineering/facts"
import bcgX from "@/app/experience/bcg-x/facts"
import textbook from "@/app/experience/book-author/facts"
import teaching from "@/app/experience/independent-work/facts"
import agentrial from "@/app/projects/agentrial/facts"
import atlasMm from "@/app/projects/atlas-mm/facts"
import chessboardJs from "@/app/projects/chessboard-js/facts"
import concepthub from "@/app/projects/concepthub-ai/facts"
import energyForecast from "@/app/projects/energy-forecast/facts"
import flashReasoning from "@/app/projects/flash-reasoning/facts"
import flashSae from "@/app/projects/flash-sae/facts"
import foodwise from "@/app/projects/foodwise/facts"
import gpufsm from "@/app/projects/gpufsm/facts"
import genres from "@/app/projects/music-genre-classification/facts"
import landfills from "@/app/projects/perivallon-thesis/facts"
import pvsite from "@/app/projects/pvsite/facts"
import splatslam from "@/app/projects/slam-gaussian-splatting/facts"
import torchCompileBug from "@/app/projects/torch-compile-bug/facts"
import ttsem from "@/app/projects/ttsem/facts"
import upstreamCompilers from "@/app/projects/upstream-compilers/facts"
import verifyCbl from "@/app/projects/verify-cbl/facts"
import type { Facts, Work } from "@/lib/types"

/** A work in its place on the home page. */
interface Entry {
  of: Facts
  /** takes the whole row, words at the left and figure at the right. The others go two to four to a row */
  lead?: true
  /** its figure goes to the edge of the screen */
  edge?: true
  /** its figure has something to touch, on every screen or on a wide one alone. A press on any other figure opens the work */
  touch?: true | "wide"
  /**
   * how much of the row it takes on a wide screen, in columns of the grid. Two to a row they are never equal: the wider
   * figure is the one with more to show in its width
   */
  span?: string
}

interface Group {
  /** also the anchor of the section: these are printed on CVs, do not rename */
  id: string
  label: string
  /** the name in the bar */
  short: string
  entries: Entry[]
}

/**
 * The order of the site: systems for clients first, then models and agents, then compilers. The home
 * page, the bar, the index and the previous and next links read this list. In a section the works that
 * take a whole row come first.
 */
const LIST: Group[] = [
  {
    id: "experience",
    label: "Client work",
    short: "Client work",
    entries: [
      { of: bcgX, lead: true },
      { of: pvsite, lead: true },
      { of: energyForecast, lead: true },
    ],
  },
  {
    id: "models",
    label: "Models and agents",
    short: "Models",
    entries: [
      { of: landfills, lead: true, edge: true },
      { of: splatslam, lead: true, edge: true, touch: true },
      { of: verifyCbl, span: "lg:col-span-4" },
      { of: agentrial, span: "lg:col-span-4" },
      { of: atlasMm, span: "lg:col-span-4" },
      { of: flashSae, span: "lg:col-span-5" },
      { of: flashReasoning, span: "md:col-span-12 lg:col-span-7" },
    ],
  },
  {
    id: "projects",
    label: "GPU compilers",
    short: "Compilers",
    entries: [
      { of: gpufsm, lead: true, edge: true },
      { of: upstreamCompilers, lead: true, edge: true, touch: "wide" },
      { of: torchCompileBug, span: "md:col-span-12 lg:col-span-7 xl:col-span-8" },
      { of: ttsem, span: "md:col-span-12 lg:col-span-5 xl:col-span-4" },
    ],
  },
  {
    id: "teaching",
    label: "Teaching",
    short: "Teaching",
    entries: [
      { of: teaching, span: "lg:col-span-7 xl:col-span-8" },
      { of: textbook, span: "lg:col-span-5 xl:col-span-4" },
    ],
  },
  {
    id: "earlier",
    label: "Earlier work",
    short: "Earlier",
    entries: [
      { of: chessboardJs, touch: true },
      { of: foodwise },
      { of: concepthub },
      { of: genres },
    ],
  },
]

const work = (facts: Facts): Work => ({ ...facts, href: `/${facts.kind}/${facts.id}/` })

export const GROUPS = LIST.map((g) => ({ ...g, entries: g.entries.map((e) => ({ ...e, work: work(e.of) })) }))

/** the sections after the works. Their anchors are on CVs too. */
export const STUDY = { id: "education", label: "Study", short: "Study" }
export const PRIZES = { id: "achievements", label: "Paper and prizes", short: "Paper" }
export const TOOLS = { id: "skills", label: "Tools", short: "Tools" }

export const DEGREES = [msc, bsc].map(work)

/** every work, in the order of the site */
export const WORKS: Work[] = [...GROUPS.flatMap((g) => g.entries.map((e) => e.work)), ...DEGREES]

/** the work with this id. A wrong one stops the build */
export function workOf(id: string): Work {
  const found = WORKS.find((w) => w.id === id)
  if (!found) throw new Error(`lib/works.ts has no ${id}`)
  return found
}

export interface IndexGroup {
  id: string
  label: string
  short: string
  entries: { id: string; label: string; href: string }[]
}

/** the works by name, for the bar and the footer: nothing in it that they do not print, because the bar sends it to the browser */
export const INDEX: IndexGroup[] = GROUPS.map(({ id, label, short, entries }) => ({
  id,
  label,
  short,
  entries: entries.map(({ work }) => ({ id: work.id, label: work.label, href: work.href })),
}))
