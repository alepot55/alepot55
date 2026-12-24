import type { ReactNode } from "react"
import { Book } from "@/app/experience/book-author/figures/book"
import { Weeks } from "@/app/experience/independent-work/figures/weeks"
import { Runs } from "@/app/projects/agentrial/figures/trials"
import { Held } from "@/app/projects/atlas-mm/figures/held"
import { Chess } from "@/app/projects/chessboard-js/figures/chess"
import { Concepts } from "@/app/projects/concepthub-ai/figures/concepts"
import { Zones } from "@/app/projects/energy-forecast/figures/zones"
import { Prefix } from "@/app/projects/flash-reasoning/figures/prefix"
import { Decoder } from "@/app/projects/flash-sae/figures/decoder"
import { FoodwiseTwo } from "@/app/projects/foodwise/figures/screens"
import { Languages } from "@/app/projects/gpufsm/figures/relative"
import { Genres } from "@/app/projects/music-genre-classification/figures/genres"
import { Grids } from "@/app/projects/perivallon-thesis/figures/grids"
import { Objects } from "@/app/projects/perivallon-thesis/figures/objects"
import { Viterbo } from "@/app/projects/pvsite/figures/viterbo"
import { Clip } from "@/app/projects/slam-gaussian-splatting/figures/clip"
import { Shift } from "@/app/projects/torch-compile-bug/figures/shift"
import { Overrun } from "@/app/projects/ttsem/figures/overrun"
import { Timeline } from "@/app/projects/upstream-compilers/figures/timeline"
import { Rounding } from "@/app/projects/verify-cbl/figures/rounding"

/** The figure of each work on the home page, and where another page points at it. Its own page opens on a larger one, if it has one. */
export const FIGURES: Record<string, ReactNode> = {
  pvsite: <Viterbo />,
  "energy-forecast": (
    <div className="max-w-[23rem]">
      <Zones />
    </div>
  ),
  "perivallon-thesis": <Objects />,
  "slam-gaussian-splatting": <Clip />,
  "verify-cbl": <Rounding />,
  agentrial: <Runs />,
  "atlas-mm": <Held />,
  "flash-sae": <Decoder />,
  "flash-reasoning": <Prefix />,
  gpufsm: <Languages />,
  "upstream-compilers": <Timeline />,
  "torch-compile-bug": <Shift />,
  ttsem: <Overrun />,
  "independent-work": <Weeks />,
  "book-author": <Book />,
  "chessboard-js": <Chess />,
  foodwise: <FoodwiseTwo />,
  "concepthub-ai": <Concepts />,
  "music-genre-classification": <Genres />,
  "msc-computer-engineering": <Grids />,
  "bsc-computer-engineering": <Clip />,
}
