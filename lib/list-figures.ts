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
  /** `still` stays in place while the other cells move. `last` lands last, on top of the others. */
  layers: { tone: Tone; cells: Cell[]; still?: boolean; last?: boolean }[]
}

/** The scene of components/figures/grids.tsx: 210 metres, in the cells of 38.4 a 120 cm classifier can point at. */
export const SCENE = { side: 210, cell: 38.4, at: [126, 77.8], object: 7.5 } as const

export function scene(): Shape {
  const { side, cell, at: [x, y], object } = SCENE
  const hot: Cell = [Math.floor(x / cell) * cell, Math.floor(y / cell) * cell, cell, cell]
  const cells: Cell[] = []
  for (let v = 0; v < side; v += cell)
    for (let u = 0; u < side; u += cell) if (u !== hot[0] || v !== hot[1]) cells.push([u, v, Math.min(cell, side - u), Math.min(cell, side - v)])
  return {
    box: [side, side],
    gap: 2,
    layers: [
      { tone: "field", cells },
      { tone: "ink", cells: [hot] },
      { tone: "out", cells: [[x, y, object, object]], last: true },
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

export const REPOS = ["LLVM", "Triton", "PyTorch"]

/** One square for each patch that landed, a row for each project. */
export function landed(): Shape {
  const cells = REPOS.flatMap((repo, i) => patches.filter((p) => p.repo === repo).map((_, n): Cell => [n, i, 1, 1]))
  return { box: [7, 3], gap: 3, names: { over: 22, side: 62 }, layers: [{ tone: "out", cells }] }
}
