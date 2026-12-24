import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Chess } from "./figures/chess"
import { Releases } from "./figures/releases"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Chess calls />}
      figures={{
        releases: <Releases />,
      }}
    />
  )
}
