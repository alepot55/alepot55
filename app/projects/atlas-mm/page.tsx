import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Held, Profit } from "./figures/held"
import { Inventory } from "./figures/inventory"
import { Quotes } from "./figures/market"
import { OrderBook } from "./figures/order-book"

export const metadata = metadataOf(facts)

export default function Page() {
  return (
    <WorkPage
      of={facts}
      opening={<Held />}
      figures={{
        "order-book": <OrderBook />,
        quotes: <Quotes />,
        inventory: <Inventory />,
        profit: <Profit />,
      }}
    />
  )
}
