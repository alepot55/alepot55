import type { ReactNode } from "react"
import { tileLanes } from "@/lib/tile-lanes"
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
import { Book, Foodwise, FoodwiseTwo } from "@/components/figures/screens"
import { Sparse } from "@/components/figures/sparse"
import { Tile } from "@/components/figures/tile"
import { Timeline } from "@/components/figures/timeline"
import { Trials } from "@/components/figures/trials"
import { Funnel, Viterbo } from "@/components/figures/viterbo"
import { Zones } from "@/components/figures/zones"

/** The figure of a work, on the home page and at the top of its own. ConceptHub is offline and has none. */
export const FIGURES: Record<string, ReactNode> = {
  gpufsm: <Languages />,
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
}

/** The home page has less room for the app, and there Italy is as tall as the figures beside it. */
export const HOME_FIGURES: Record<string, ReactNode> = {
  ...FIGURES,
  foodwise: <FoodwiseTwo />,
  "energy-forecast": (
    <div className="max-w-[23rem]">
      <Zones />
    </div>
  ),
}

const open = tileLanes.filter((l) => l.open).length

/** Second figures, for the detail pages. */
export const MORE_FIGURES: Record<string, { caption: string; figure: ReactNode }[]> = {
  gpufsm: [
    { caption: "Triton's time over CUDA's on the 13 benchmarks of the course project the paper grew from, each side with its best technique. The median is 10.2x.", figure: <Benchmarks /> },
    {
      caption: `What the pass does. Each lane of a GPU tile reads one line of text, one character per step, and the lines here are ${tileLanes.length} of my pull request titles. With one exit, a lane that has finished keeps stepping until the longest is done. Green is the steps that an exit per lane removes. ${tileLanes.length - open} of the ${tileLanes.length} landed, and the ${open} in grey are open.`,
      figure: <Tile lanes={tileLanes} />,
    },
  ],
  ttsem: [
    {
      caption: "The 88 stages of one compilation. Green stages still compute the right result, black ones the wrong one. Grey ones are not modelled. The bug enters where the green ends, at tritongpu-fuse-nested-loops.",
      figure: <Passes />,
    },
  ],
  pvsite: [{ caption: "Parcels left after each step.", figure: <Funnel /> }],
  "perivallon-thesis": [
    { caption: "Objects found inside the top 10 percent of the map, out of 351. Black is before, green is what the teacher adds.", figure: <Recall /> },
  ],
}
