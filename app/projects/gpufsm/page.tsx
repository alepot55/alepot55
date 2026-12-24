import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Automaton } from "./figures/automaton"
import { EarlyExit } from "./figures/early-exit"
import { tileLanes } from "./figures/lanes"
import { Quadrants } from "./figures/quadrants"
import { Benchmarks, Languages } from "./figures/relative"
import { Throughput } from "./figures/throughput"
import { Tile } from "./figures/tile"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Languages />}
      figures={{
        automaton: <Automaton />,
        quadrants: <Quadrants />,
        "early-exit": <EarlyExit />,
        throughput: <Throughput />,
        tile: <Tile lanes={tileLanes} />,
        benchmarks: <Benchmarks />,
      }}
    />
  )
}
