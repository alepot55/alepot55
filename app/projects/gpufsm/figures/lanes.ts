import type { Lane } from "@/app/projects/gpufsm/figures/tile"
import upstream from "@/data/figures/upstream.json"

/** the lanes of a tile, and the steps they run together, one for each character of the longest title: the same as in tile.tsx */
const [LANES, COLS] = [32, 79]

const first = (state: string) => upstream.filter((p) => p.state === state && p.title.length <= COLS)

/** the pull requests that landed, then open ones and then closed ones until the 32 lanes of the tile are full, in the order they were opened */
const chosen = new Set([...first("landed"), ...first("open"), ...first("closed")].slice(0, LANES))
export const tileLanes: Lane[] = upstream.filter((p) => chosen.has(p)).map((p) => ({ title: p.title, url: p.url, landed: p.state === "landed" }))
