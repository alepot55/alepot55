import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Datasets, Networks, Pretrained } from "./figures/accuracy"
import { Heard } from "./figures/heard"
import { Split } from "./figures/split"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Heard />}
      figures={{
        split: <Split />,
        pretrained: <Pretrained />,
        networks: <Networks />,
        datasets: <Datasets />,
      }}
    />
  )
}
