import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Clip } from "./figures/clip"
import { Compare } from "./figures/compare"
import { Paths } from "./figures/paths"
import { Room } from "./figures/room"
import { Splats } from "./figures/splats"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Clip first />}
      figures={{
        room: <Room />,
        compare: <Compare />,
        splats: <Splats />,
        paths: <Paths />,
      }}
    />
  )
}
