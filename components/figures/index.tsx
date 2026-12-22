import type { ReactNode } from "react"
import { heroLanes } from "@/lib/hero-lanes"
import { Chess } from "@/components/figures/chess"
import { Clip } from "@/components/figures/clip"
import { Genres } from "@/components/figures/genres"
import { Grids, Recall } from "@/components/figures/grids"
import { Hours } from "@/components/figures/counts"
import { Inventory } from "@/components/figures/inventory"
import { Launches } from "@/components/figures/launches"
import { Benchmarks, Languages } from "@/components/figures/relative"
import { Passes } from "@/components/figures/passes"
import { Platform } from "@/components/figures/platform"
import { Prefix } from "@/components/figures/prefix"
import { Rounding } from "@/components/figures/rounding"
import { Book, ConceptHub, Foodwise } from "@/components/figures/screens"
import { Sparse } from "@/components/figures/sparse"
import { Tile } from "@/components/figures/tile"
import { Timeline } from "@/components/figures/timeline"
import { Trials } from "@/components/figures/trials"
import { Funnel, Viterbo } from "@/components/figures/viterbo"
import { Zones } from "@/components/figures/zones"

/** One figure per work. The home page and the detail page show the same one. */
export const FIGURES: Record<string, ReactNode> = {
  gpufsm: <Tile lanes={heroLanes} />,
  "upstream-compilers": <Timeline />,
  ttsem: <Launches />,
  "flash-sae": <Sparse />,
  "flash-reasoning": <Prefix />,
  "bcg-x": <Platform />,
  pvsite: <Viterbo />,
  "energy-forecast": <Zones />,
  "independent-work": <Hours />,
  "book-author": <Book />,
  "perivallon-thesis": <Grids />,
  "slam-gaussian-splatting": <Clip />,
  "atlas-mm": <Inventory />,
  agentrial: <Trials />,
  "verify-cbl": <Rounding />,
  "music-genre-classification": <Genres />,
  "chessboard-js": <Chess />,
  foodwise: <Foodwise />,
  "concepthub-ai": <ConceptHub />,
}

/** Second figures, for the detail pages. */
export const MORE_FIGURES: Record<string, { caption: string; figure: ReactNode }[]> = {
  gpufsm: [
    { caption: "Time for the same automaton and the same algorithm, relative to CUDA. RTX 4070, median of five random automata per size.", figure: <Languages /> },
    { caption: "Triton's time over CUDA's on the 13 benchmarks of the course project the paper grew from, each side with its best technique. The median is 10.2x.", figure: <Benchmarks /> },
  ],
  ttsem: [
    {
      caption: "The 88 stages of one compilation. Black disagrees with the GPU, green agrees. The change of colour is the pass with the bug, tritongpu-fuse-nested-loops.",
      figure: <Passes />,
    },
  ],
  pvsite: [{ caption: "The same three counts as lengths.", figure: <Funnel /> }],
  "perivallon-thesis": [
    { caption: "Objects found inside the top 10 percent of the map, out of 351. Black is before, green is what the teacher adds.", figure: <Recall /> },
  ],
}
