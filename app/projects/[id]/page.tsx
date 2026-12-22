import type { Metadata } from "next"
import { Detail, detailMetadata, detailParams } from "@/components/detail"

type Props = { params: { id: string } }

export function generateStaticParams() {
  return detailParams("projects")
}

export function generateMetadata({ params }: Props): Metadata {
  return detailMetadata("projects", params.id)
}

export default function Page({ params }: Props) {
  return <Detail kind="projects" id={params.id} />
}
