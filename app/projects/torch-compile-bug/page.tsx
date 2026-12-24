import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { After, FiveRuns, Fix, Found, Hours, Kernel, Steps } from "./figures/bug"
import { InPlace } from "./figures/in-place"
import { Shift } from "./figures/shift"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Shift />}
      figures={{
        "five-runs": <FiveRuns />,
        found: <Found />,
        fix: <Fix />,
        hours: <Hours />,
        kernel: <Kernel />,
        "in-place": <InPlace />,
        steps: <Steps />,
        after: <After />,
      }}
    />
  )
}
