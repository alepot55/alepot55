import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Settled, Solver } from "./figures/cases"
import { Pennies } from "./figures/pennies"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Pennies />}
      figures={{
        settled: <Settled />,
        solver: <Solver />,
      }}
    />
  )
}
