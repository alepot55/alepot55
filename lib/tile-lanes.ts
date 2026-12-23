import tileOpen from "@/data/figures/tile-open.json"
import upstream from "@/data/figures/upstream.json"

/** the landed pull requests, and open ones to fill the 32 lanes of the tile on the automata page */
export const tileLanes = upstream
  .filter((p) => p.state === "landed" || tileOpen.includes(p.n))
  .map((p) => ({ title: p.title, url: p.url, open: p.state === "open" }))
