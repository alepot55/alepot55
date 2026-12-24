import { Recall } from "@/app/projects/perivallon-thesis/figures/grids"
import { Objects } from "@/app/projects/perivallon-thesis/figures/objects"
import { Teams } from "@/components/home/teams"
import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={
        // the two squares, their words and their key, whole on the screen
        <div className="lg:max-w-[calc((var(--room)-8rem)*2+2.5rem)]">
          <Objects />
        </div>
      }
      figures={{
        recall: <Recall />,
        teams: <Teams />,
      }}
    />
  )
}
