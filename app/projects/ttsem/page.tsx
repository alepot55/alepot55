import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Accepted } from "./figures/accepted"
import { Compiled } from "./figures/compiled"
import { Launches } from "./figures/launches"
import { Passes } from "./figures/passes"
import { PastEnd } from "./figures/past-end"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<PastEnd />}
      figures={{
        launches: <Launches />,
        accepted: <Accepted />,
        passes: <Passes />,
        compiled: <Compiled />,
      }}
    />
  )
}
