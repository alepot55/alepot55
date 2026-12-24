import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Weeks } from "./figures/weeks"

export const metadata = metadataOf(facts)

export default function Page() {
  return <WorkPage of={facts} opening={<Weeks large />} />
}
