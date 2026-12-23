import patches from "@/data/figures/landed.json"
import run from "@/data/figures/trials.json"

/** what a cell is painted with: a colour of the page, or for the map a step of `out` */
export type Tone = "field" | "line" | "ink" | "out" | "out1" | "out2" | "out4"
export type Cell = [x: number, y: number, w: number, h: number]

/** a figure as flat cells, in units of its box. `gap` is the paper between two cells, in pixels. */
export interface Shape {
  box: [w: number, h: number]
  gap: number
  /** runs into the right and the bottom edge of its place: what is left over goes to the other two */
  edge?: boolean
  /** `still` stays in place while the other cells move. `last` lands last, on top of the others. */
  layers: { tone: Tone; cells: Cell[]; still?: boolean; last?: boolean }[]
}

/** The scene of components/figures/grids.tsx: 210 metres, in the cells of 38.4 a 120 cm classifier can point at. */
export function scene(): Shape {
  const side = 210
  const cell = 38.4
  const [x, y] = [126, 77.8]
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
      { tone: "out", cells: [[x, y, 7.5, 7.5]], last: true },
    ],
  }
}

/** The recorded run of agentrial, 7 cases of 20 trials, the case that fails most often last. */
export function trials(tall: boolean): Shape {
  const failed = (s: string) => s.split("0").length - 1
  const cases = [...run.cases].sort((a, b) => failed(a.passed) - failed(b.passed))
  const at = (result: string) =>
    cases.flatMap((c, i) => [...c.passed].flatMap((r, n): Cell[] => (r === result ? [tall ? [i, n, 1, 1] : [n, i, 1, 1]] : [])))
  return {
    box: tall ? [7, 20] : [20, 7],
    gap: 2,
    edge: true,
    layers: [
      { tone: "out", cells: at("1") },
      { tone: "ink", cells: at("0") },
    ],
  }
}

/** One square for each patch that landed, a row or a column for each project. */
export function landed(tall: boolean): Shape {
  const cells = ["LLVM", "Triton", "PyTorch"].flatMap((repo, i) => patches.filter((p) => p.repo === repo).map((_, n): Cell => (tall ? [i, n, 1, 1] : [n, i, 1, 1])))
  return { box: tall ? [3, 7] : [7, 3], gap: 3, edge: true, layers: [{ tone: "out", cells }] }
}
