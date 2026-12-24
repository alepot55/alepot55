import places from "@/data/figures/towns.json"
import map from "@/data/figures/viterbo.json"
import { commas } from "@/lib/site"

/** a place on the grid of data/figures/viterbo.json, in cells of 600 metres from its north west corner */
export type Spot = readonly [x: number, y: number]
/** what the map shows: the place in its middle, how many times larger than the whole province, and what is marked on it */
export interface Look {
  middle: Spot
  zoom: number
  /** only the quarter of the green with the most usable land */
  best?: boolean
  /** a circle around a place, in cells */
  ring?: { at: Spot; radius: number }
  /** the line around the cells the answer is about */
  edge?: string
}
/** what the assistant does with one kind of tool: `tool` is its place in TOOLS, `uses` how many of them */
export interface Step {
  tool: number
  uses: number
  text: string
  look?: Look
}
export interface Question {
  ask: string
  steps: Step[]
  answer: string
  /** what the last step writes, until it is undone */
  folder?: string
}

export const TOWNS = places.towns as unknown as Record<"Viterbo" | "Tarquinia" | "Orte", Spot>
export const NEAR = 10
const KM = 0.6
export const [WIDE, HIGH] = [map.w, map.h]

/** the 34 tools, by what they can touch */
export const TOOLS = [
  { n: 13, does: "read", what: "a parcel, a town, the manual" },
  { n: 14, does: "change the screen", what: "the map, the filters, a page" },
  { n: 7, does: "write", what: "a folder, a note, a saved search" },
  { n: 0, does: "send or buy", what: "there is no tool for it" },
]
const [READ, SCREEN, WRITE, SEND] = TOOLS.keys()

/** the cells of a path of viterbo.json, which is made of rows one cell high */
const cells = (d: string) => [...d.matchAll(/M(\d+) (\d+)h(\d+)/g)].flatMap(([, x, y, w]) => Array.from({ length: +w }, (_, i): Spot => [+x + i, +y]))
export const LAND = cells(map.base)
const KEPT = map.kept.flatMap(cells)
const BEST = cells(map.kept[3])

const key = ([x, y]: Spot) => `${x} ${y}`
const km = ([a, b]: Spot, [x, y]: Spot) => Math.hypot(a - x, b - y) * KM
const near = (town: Spot, all: Spot[]) => all.filter(([x, y]) => km([x + 0.5, y + 0.5], town) <= NEAR)

/** the cells in groups that touch, by a side or a corner, the largest first */
function groups(all: Spot[]) {
  const left = new Map(all.map((c) => [key(c), c]))
  const found: Spot[][] = []
  for (const first of all) {
    if (!left.delete(key(first))) continue
    const group = [first]
    // it grows while it is read
    for (const [x, y] of group)
      for (const dx of [-1, 0, 1])
        for (const dy of [-1, 0, 1]) {
          const next = left.get(key([x + dx, y + dy]))
          if (next && left.delete(key(next))) group.push(next)
        }
    found.push(group)
  }
  return found.sort((a, b) => b.length - a.length)
}

/** the line around some cells: the sides that no other of them shares */
function edge(some: Spot[]) {
  const has = new Set(some.map(key))
  const side = (x: number, y: number, d: string) => (has.has(key([x, y])) ? "" : d)
  return some.map(([x, y]) => side(x, y - 1, `M${x} ${y}h1`) + side(x, y + 1, `M${x} ${y + 1}h1`) + side(x - 1, y, `M${x} ${y}v1`) + side(x + 1, y, `M${x + 1} ${y}v1`)).join("")
}

/** as large as it can be with `radius` km in sight on every side */
const zoom = (radius: number) => +((HIGH * KM) / (2 * radius)).toFixed(2)
const around = (town: Spot): Look => ({ middle: town, zoom: zoom(NEAR + 1), ring: { at: town, radius: +(NEAR / KM).toFixed(2) } })

const group = groups(BEST)[0]
const middle: Spot = [0, 1].map((i) => +(group.reduce((sum, c) => sum + c[i] + 0.5, 0) / group.length).toFixed(1)) as [number, number]
const [town, far] = Object.entries(TOWNS)
  .map(([name, at]) => [name, km(at, middle)] as const)
  .sort((a, b) => a[1] - b[1])[0]

const byTarquinia = near(TOWNS.Tarquinia, LAND).length
const byOrte = near(TOWNS.Orte, BEST)

/** What a reader can ask, and what the assistant does. Every number is counted here, on the public map. */
export const QUESTIONS: Question[] = [
  {
    ask: "Where is the most usable land?",
    steps: [
      { tool: READ, uses: 1, text: `the ${commas(LAND.length)} cells of the province` },
      { tool: SCREEN, uses: 1, text: "keeps the best 25 percent of the green cells", look: { middle: [WIDE / 2, HIGH / 2], zoom: 1, best: true } },
      { tool: SCREEN, uses: 1, text: "goes to the largest group of them", look: { middle, zoom: zoom(8), best: true, edge: edge(group) } },
    ],
    answer: `About ${Math.round(far)} km from ${town}: ${group.length} cells side by side, each among the best 25 percent for usable land.`,
  },
  {
    ask: "What is left near Tarquinia?",
    steps: [
      { tool: READ, uses: 1, text: `the ${byTarquinia} cells within ${NEAR} km of Tarquinia` },
      { tool: SCREEN, uses: 1, text: "goes to Tarquinia", look: around(TOWNS.Tarquinia) },
    ],
    answer: `${near(TOWNS.Tarquinia, KEPT).length} of the ${byTarquinia} cells have land where a plant may go, and ${near(TOWNS.Tarquinia, BEST).length} are among the best 25 percent.`,
  },
  {
    ask: "Save the best cells near Orte",
    steps: [
      { tool: READ, uses: 1, text: `the ${near(TOWNS.Orte, LAND).length} cells within ${NEAR} km of Orte` },
      { tool: SCREEN, uses: 1, text: `shows the ${byOrte.length} with the most usable land`, look: { ...around(TOWNS.Orte), best: true, edge: edge(byOrte) } },
      { tool: WRITE, uses: 2, text: `a folder named Orte, with the ${byOrte.length} cells` },
    ],
    answer: "Written. The folder is on the map, and one press takes it back.",
    folder: `Folder Orte, ${byOrte.length} cells`,
  },
  {
    ask: "Make an offer for this land",
    steps: [{ tool: SEND, uses: 0, text: "there is no tool for it" }],
    answer: `It cannot: none of its ${TOOLS.reduce((sum, t) => sum + t.n, 0)} tools sends or buys anything.`,
  },
]
