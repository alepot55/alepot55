import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Concepts } from "./figures/concepts"
import { Features, Services } from "./figures/services"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Concepts large />}
      figures={{
        features: <Features />,
        services: <Services />,
      }}
    />
  )
}
