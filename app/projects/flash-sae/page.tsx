import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Step } from "./figures/step"
import { Training } from "./figures/training"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Training large />}
      figures={{
        step: <Step />,
      }}
    />
  )
}
