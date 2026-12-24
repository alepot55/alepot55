import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Compiled } from "./figures/compiled"
import { Launches } from "./figures/launches"
import { Passes } from "./figures/passes"
import { PastEnd } from "./figures/past-end"
import { Races } from "./figures/races"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<PastEnd />}
      figures={{
        launches: <Launches />,
        passes: <Passes />,
        races: <Races />,
        compiled: <Compiled />,
      }}
    />
  )
}
