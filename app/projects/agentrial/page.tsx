import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Interval } from "./figures/interval"
import { Noise } from "./figures/noise"
import { Answers, Session } from "./figures/session"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Session />}
      figures={{
        answers: <Answers />,
        interval: <Interval />,
        noise: <Noise />,
      }}
    />
  )
}
