import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Decoder } from "./figures/decoder"
import { Forward } from "./figures/forward"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Decoder large />}
      figures={{
        forward: <Forward />,
      }}
    />
  )
}
