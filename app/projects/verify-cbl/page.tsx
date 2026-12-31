import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Faults } from "./figures/faults"
import { Pennies } from "./figures/pennies"

export const metadata = metadataOf(facts)

export default function Page() {
  return <WorkPage of={facts} opening={<Pennies />} figures={{ faults: <Faults /> }} />
}
