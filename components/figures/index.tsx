import type { ReactNode } from "react"
import { Branches } from "@/components/figures/branches"
import { Cells } from "@/components/figures/cells"
import { Chess } from "@/components/figures/chess"
import { Clip } from "@/components/figures/clip"
import { Concepts } from "@/components/figures/concepts"
import { Decoder } from "@/components/figures/decoder"
import { Genres } from "@/components/figures/genres"
import { Grids } from "@/components/figures/grids"
import { Heard } from "@/components/figures/heard"
import { Hours } from "@/components/figures/counts"
import { Inventory } from "@/components/figures/inventory"
import { Launches } from "@/components/figures/launches"
import { Languages } from "@/components/figures/relative"
import { Objects } from "@/components/figures/objects"
import { Overrun } from "@/components/figures/overrun"
import { Pennies } from "@/components/figures/pennies"
import { Prefix } from "@/components/figures/prefix"
import { Rounding } from "@/components/figures/rounding"
import { Services } from "@/components/figures/services"
import { Shift } from "@/components/figures/shift"
import { Book, Foodwise, FoodwiseTwo } from "@/components/figures/screens"
import { Sparse } from "@/components/figures/sparse"
import { Timeline } from "@/components/figures/timeline"
import { Trials } from "@/components/figures/trials"
import { Viterbo } from "@/components/figures/viterbo"
import { Weeks } from "@/components/figures/weeks"
import { Zones } from "@/components/figures/zones"

/** The figure at the top of the page of a work. */
export const FIGURES: Record<string, ReactNode> = {
  gpufsm: <Languages />,
  "upstream-compilers": <Timeline />,
  "torch-compile-bug": <Shift />,
  ttsem: <Launches />,
  "flash-sae": <Sparse />,
  "flash-reasoning": <Branches />,
  pvsite: <Viterbo />,
  "energy-forecast": <Zones />,
  "independent-work": <Hours />,
  "book-author": <Book />,
  "perivallon-thesis": <Cells />,
  "slam-gaussian-splatting": <Clip first />,
  "atlas-mm": <Inventory />,
  agentrial: <Trials />,
  "verify-cbl": <Pennies />,
  "music-genre-classification": <Heard />,
  "chessboard-js": <Chess calls />,
  foodwise: <Foodwise first />,
  "concepthub-ai": <Services />,
  // a degree opens on its thesis
  "msc-computer-engineering": <Grids />,
  "bsc-computer-engineering": <Clip first />,
}

/**
 * On the home page, and where another page points at the work. The same figure, except where the page
 * of the work has one to play with, and where the column is narrower.
 */
export const HOME_FIGURES: Record<string, ReactNode> = {
  ...FIGURES,
  "slam-gaussian-splatting": <Clip />,
  "bsc-computer-engineering": <Clip />,
  agentrial: <Trials runs />,
  ttsem: <Overrun />,
  "flash-sae": <Decoder />,
  "flash-reasoning": <Prefix />,
  "perivallon-thesis": <Objects />,
  "verify-cbl": <Rounding />,
  "chessboard-js": <Chess />,
  "music-genre-classification": <Genres />,
  foodwise: <FoodwiseTwo />,
  "concepthub-ai": <Concepts />,
  "independent-work": <Weeks />,
  "energy-forecast": (
    <div className="max-w-[23rem]">
      <Zones />
    </div>
  ),
}

/** the figures of the home page with something to touch. A click on any other opens the work. */
export const PLAYABLE = new Set(["upstream-compilers", "slam-gaussian-splatting", "agentrial", "chessboard-js"])
