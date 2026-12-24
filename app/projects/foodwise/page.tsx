import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Prototype } from "./figures/prototype"
import { Foodwise } from "./figures/screens"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Foodwise first />}
      figures={{
        prototype: <Prototype />,
      }}
    />
  )
}
