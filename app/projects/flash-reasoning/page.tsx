import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Branches } from "./figures/branches"
import { Latency } from "./figures/latency"
import { Refcount } from "./figures/refcount"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Branches />}
      figures={{
        latency: <Latency />,
        refcount: <Refcount />,
      }}
    />
  )
}
