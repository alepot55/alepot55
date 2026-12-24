import patches from "@/data/figures/landed.json"
import run from "@/data/figures/trials.json"

/** what a cell is painted with: a colour of the page, or for the map a step of `out` */
export type Tone = "field" | "line" | "ink" | "out" | "out1" | "out2" | "out4"
export type Cell = [x: number, y: number, w: number, h: number]

/** a figure as flat cells, in units of its box. `gap` is the paper between two cells, in pixels. */
export interface Shape {
  box: [w: number, h: number]
  gap: number
  /** each row has its name, which takes this many pixels over the marks, or beside them where the figure is too low for that */
  names?: { over: number; side: number }
  /** it fills its place, and a mark is never shorter than this many pixels: a line of one day can still be seen */
  stretch?: number
  /** `still` stays in place while the other cells move. `last` lands last, on top of the others. */
  layers: { tone: Tone; cells: Cell[]; still?: boolean; last?: boolean }[]
}

/** Of a hundred objects of waste, how many are in the tenth of the image the model marks most: the two figures of the thesis */
export const FOUND = { before: 28, after: 66 } as const

/** A gauge of a hundred squares, filled from the bottom: one square is one percent of the objects. */
export function found(): Shape {
  const cells = Array.from({ length: 100 }, (_, k): Cell => [k % 10, 9 - Math.floor(k / 10), 1, 1])
  return {
    box: [10, 10],
    gap: 3,
    layers: [
      { tone: "field", cells: cells.slice(FOUND.after) },
      { tone: "ink", cells: cells.slice(0, FOUND.before) },
      { tone: "out", cells: cells.slice(FOUND.before, FOUND.after) },
    ],
  }
}

const failed = (s: string) => s.split("0").length - 1
/** the seven tests of the recorded run of agentrial, the one that fails most often first */
export const TESTS = [...run.cases].sort((a, b) => failed(b.passed) - failed(a.passed))

/** 7 tests of 20 trials, a row for each test, in the order they were run. */
export function trials(): Shape {
  const at = (result: string) => TESTS.flatMap((c, i) => [...c.passed].flatMap((r, n): Cell[] => (r === result ? [[n, i, 1, 1]] : [])))
  return {
    box: [20, 7],
    gap: 2,
    names: { over: 22, side: 112 },
    layers: [
      { tone: "out", cells: at("1") },
      { tone: "ink", cells: at("0") },
    ],
  }
}

const REPOS = ["LLVM", "Triton", "PyTorch"]
const DAY = 86_400_000
/** the calendar of the patches: from the days the first was opened to the day the last landed */
const [START, END] = ["2026-06-28", patches[patches.length - 1].to].map((d) => Date.parse(d) / DAY)
const DAYS = END - START
/** in rows: the names of the months over the lines, and the space between two projects */
const [HEAD, APART] = [1.9, 1.1]
const ROWS = HEAD + patches.length + (REPOS.length - 1) * APART
/** one line for each patch, a project after the other, in the order they were opened */
const LANDED = REPOS.flatMap((repo, i) =>
  patches
    .filter((p) => p.repo === repo)
    .sort((a, b) => (a.from < b.from ? -1 : 1))
    .map((p) => ({ from: Date.parse(p.from) / DAY - START, to: Date.parse(p.to) / DAY - START, repo, i })),
).map((p, n) => ({ ...p, y: HEAD + n + p.i * APART }))
const MONTHS = ["July", "August", "September", "October", "November", "December"].map((name, i) => ({ name, at: Date.UTC(2026, 6 + i) / DAY - START, end: Math.min(DAYS, Date.UTC(2026, 7 + i) / DAY - START) }))

/** the names on it, in percent of the figure. A project has its own on its second line, where no line of its has started */
export const CALENDAR = {
  months: MONTHS.map((m) => ({ name: m.name, x: (m.at / DAYS) * 100 })),
  repos: REPOS.map((name) => ({ name, y: ((LANDED.find((p) => p.repo === name)!.y + 1) / ROWS) * 100 })),
}

/** One line for each patch that landed, from the day it was opened to the day it landed. */
export function landed(): Shape {
  return {
    box: [DAYS, ROWS],
    gap: 0,
    stretch: 7,
    layers: [
      { tone: "field", still: true, cells: MONTHS.filter((_, i) => i % 2 === 0).map((m): Cell => [m.at, 0, m.end - m.at, ROWS]) },
      { tone: "out", cells: LANDED.map((p): Cell => [p.from, p.y, p.to - p.from, 0.64]) },
    ],
  }
}

/** The figures drawn from their numbers. The two maps come as files, and the room is a picture. */
export const SHAPES: Record<string, () => Shape> = { agentrial: trials, "perivallon-thesis": found, "upstream-compilers": landed }
