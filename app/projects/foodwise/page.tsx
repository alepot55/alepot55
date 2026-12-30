import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { App } from "./figures/app"
import { Foodwise } from "./figures/screens"
import { Week } from "./figures/week"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Foodwise />}
      figures={{
        week: <Week />,
        app: <App />,
      }}
    />
  )
}
