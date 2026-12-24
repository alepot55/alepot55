import { Grids, Recall } from "@/app/projects/perivallon-thesis/figures/grids"
import { Teams } from "@/components/home/teams"
import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Grids />}
      figures={{
        recall: <Recall />,
        teams: <Teams />,
      }}
    />
  )
}
