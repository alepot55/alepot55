import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Quotes } from "./figures/market"
import { OrderBook } from "./figures/order-book"
import { Profit } from "./figures/profit"
import { Run } from "./figures/run"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Run />}
      figures={{
        "order-book": <OrderBook />,
        quotes: <Quotes />,
        profit: <Profit />,
      }}
    />
  )
}
