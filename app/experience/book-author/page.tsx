import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { Book } from "./figures/book"

export const metadata = metadataOf(facts)

export default function Page() {
  return <WorkPage of={facts} opening={<Book first />} />
}
