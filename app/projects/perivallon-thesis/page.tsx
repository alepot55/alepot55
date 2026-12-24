import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Alone } from "./figures/alone"
import { Recall } from "./figures/grids"
import { Heap } from "./figures/heap"
import { Predictions } from "./figures/predictions"
import { Stages, Where } from "./figures/stages"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Heap />}
      figures={{
        where: <Where />,
        stages: <Stages />,
        recall: <Recall />,
        alone: <Alone />,
        aerial: <Recall on="aerial" />,
        predictions: <Predictions />,
      }}
    />
  )
}
