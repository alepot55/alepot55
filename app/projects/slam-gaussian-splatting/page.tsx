import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Clip } from "./figures/clip"
import { Compare } from "./figures/compare"
import { Splats } from "./figures/splats"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Clip first />}
      figures={{
        compare: <Compare />,
        splats: <Splats />,
      }}
    />
  )
}
