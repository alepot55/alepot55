import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Automaton } from "./figures/automaton"
import { EarlyExit } from "./figures/early-exit"
import { tileLanes } from "./figures/lanes"
import { Pass } from "./figures/pass"
import { Languages } from "./figures/relative"
import { Rewritten } from "./figures/rewritten"
import { Throughput } from "./figures/throughput"
import { Tile } from "./figures/tile"
import { Warps } from "./figures/warps"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Languages />}
      figures={{
        automaton: <Automaton />,
        warps: <Warps />,
        rewritten: <Rewritten />,
        "early-exit": <EarlyExit />,
        throughput: <Throughput />,
        tile: <Tile lanes={tileLanes} />,
        pass: <Pass />,
      }}
    />
  )
}
