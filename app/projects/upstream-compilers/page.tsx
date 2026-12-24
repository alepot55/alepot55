import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Barriers } from "./figures/barriers"
import { Fold } from "./figures/fold"
import { Timeline } from "./figures/timeline"
import { Uniformity } from "./figures/uniformity"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Timeline />}
      figures={{
        barriers: <Barriers />,
        fold: <Fold />,
        uniformity: <Uniformity />,
      }}
    />
  )
}
