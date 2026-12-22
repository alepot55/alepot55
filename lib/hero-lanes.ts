import upstream from "@/data/figures/upstream.json"

/** open pull requests that sit in the first figure next to the 21 landed ones, to fill 32 lanes */
const OPEN_IN_TILE = new Set([
  216605, 216853, 218226, 220722, 220740, 220825, 221393, 221532, 11728, 198328, 12602,
])

export const heroLanes = upstream
  .filter((p) => p.state === "landed" || OPEN_IN_TILE.has(p.n))
  .map((p) => ({ title: p.title, url: p.url }))
