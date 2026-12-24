import type { Cell, Shape } from "@/components/figures/shapes"
import { FOUND } from "@/app/projects/perivallon-thesis/figures/numbers"
import patches from "@/data/figures/landed.json"
import { SINCE, months } from "@/lib/patches"

const { before, after } = FOUND.coarse

/** A gauge of a hundred squares, filled from the bottom: one square is one percent of the objects. */
export function found(): Shape {
  const cells = Array.from({ length: 100 }, (_, k): Cell => [k % 10, 9 - Math.floor(k / 10), 1, 1])
  return {
    box: [10, 10],
    gap: 3,
    layers: [
      { tone: "field", cells: cells.slice(after) },
      { tone: "ink", cells: cells.slice(0, before) },
      { tone: "out", cells: cells.slice(before, after) },
    ],
  }
}

const REPOS = ["LLVM", "Triton", "PyTorch"]
const DAY = 86_400_000
/** the calendar of the patches: from the days the first was opened to the day the last landed */
const [START, END] = [SINCE, patches[patches.length - 1].to].map((d) => Date.parse(d) / DAY)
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
const MONTHS = months(SINCE, patches[patches.length - 1].to)

/** the names on it, in percent of the figure. A project has its own on its second line, where no line of its has started */
export const CALENDAR = {
  months: MONTHS.filter((m) => m.named).map((m) => ({ name: m.name, x: (m.at / DAYS) * 100 })),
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
export const SHAPES: Record<string, () => Shape> = { "perivallon-thesis": found, "upstream-compilers": landed }
