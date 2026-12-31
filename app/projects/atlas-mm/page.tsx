import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Queues } from "./figures/choices"
import { Days } from "./figures/days"
import { OrderBook } from "./figures/order-book"
import { Rebates } from "./figures/rebates"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Queues />}
      figures={{
        rebates: <Rebates />,
        days: <Days />,
        "order-book": <OrderBook />,
      }}
    />
  )
}
