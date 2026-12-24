import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Errors } from "./figures/errors"
import { Italy } from "./figures/italy"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Italy />}
      figures={{
        errors: <Errors />,
      }}
    />
  )
}
