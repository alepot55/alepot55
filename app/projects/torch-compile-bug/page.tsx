import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { FiveRuns, Fix, Found, Kernel, Steps } from "./figures/bug"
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
        "in-place": <InPlace />,
        kernel: <Kernel />,
        steps: <Steps />,
        fix: <Fix />,
        found: <Found />,
      }}
    />
  )
}
