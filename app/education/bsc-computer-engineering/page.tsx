import { Clip } from "@/app/projects/slam-gaussian-splatting/figures/clip"
import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"

export const metadata = metadataOf(facts)

export default function Page() {
  return <WorkPage of={facts} opening={<Clip first />} />
}
