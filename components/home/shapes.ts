import type { Cell, Shape } from "@/components/figures/shapes"
import { FOUND } from "@/app/projects/perivallon-thesis/figures/numbers"
import patches from "@/data/figures/landed.json"
import { months } from "@/lib/patches"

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
/** the calendar of the patches: from the day the first was opened to the day the last landed */
const [FROM, TO] = [patches.reduce((a, p) => (p.from < a ? p.from : a), patches[0].from), patches[patches.length - 1].to]
const [START, END] = [FROM, TO].map((d) => Date.parse(d) / DAY)
const DAYS = END - START
/** in rows: the names of the months over all of it, and the name of a project over its lines */
const [HEAD, NAME] = [1.7, 1.9]
const ROWS = HEAD + patches.length + REPOS.length * NAME
/** one line for each patch, a project after the other, in the order they were opened */
const LANDED = REPOS.flatMap((repo, i) =>
  patches
    .filter((p) => p.repo === repo)
    .sort((a, b) => (a.from < b.from ? -1 : 1))
    .map((p) => ({ from: Date.parse(p.from) / DAY - START, to: Date.parse(p.to) / DAY - START, repo, i })),
).map((p, n) => ({ ...p, y: HEAD + n + (p.i + 1) * NAME }))
/** a month that starts with the calendar has its name on the edge, and no line */
const MONTHS = months(FROM, TO).map((m) => ({ ...m, edge: m.at < 0.02 * DAYS }))
const TOPS = REPOS.map((repo) => LANDED.find((p) => p.repo === repo)!.y - NAME)

/** the names on it, in percent of the figure. A project has its own under the line that opens it */
export const CALENDAR = {
  months: MONTHS.filter((m) => m.named).map((m) => ({ name: m.name, edge: m.edge, x: m.edge ? 0 : (m.at / DAYS) * 100 })),
  repos: REPOS.map((name, i) => ({ name, y: (TOPS[i] / ROWS) * 100 })),
}

/** One line for each patch that landed, from the day it was opened to the day it landed. */
export function landed(): Shape {
  return {
    box: [DAYS, ROWS],
    gap: 0,
    stretch: 6,
    layers: [
      { tone: "line", still: true, lines: true, cells: [...MONTHS.filter((m) => !m.edge).map((m): Cell => [m.at, 0, 0, ROWS]), ...TOPS.map((y): Cell => [0, y, DAYS, 0])] },
      { tone: "out", cells: LANDED.map((p): Cell => [p.from, p.y, p.to - p.from, 0.56]) },
    ],
  }
}

/** The figures drawn from their numbers. The two maps come as files, and the room is a picture. */
export const SHAPES: Record<string, () => Shape> = { "perivallon-thesis": found, "upstream-compilers": landed }
