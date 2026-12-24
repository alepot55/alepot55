import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Assistant } from "./figures/assistant"
import { Known } from "./figures/known"
import { Land } from "./figures/land"
import { Parcel } from "./figures/parcel"
import { Provinces } from "./figures/provinces"
import { Sizes } from "./figures/sizes"
import { Funnel } from "./figures/viterbo"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Land />}
      figures={{
        assistant: <Assistant />,
        funnel: <Funnel />,
        known: <Known />,
        parcel: <Parcel />,
        sizes: <Sizes />,
        provinces: <Provinces />,
      }}
    />
  )
}
