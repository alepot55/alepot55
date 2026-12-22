import type { Metadata } from "next"
import { Detail, detailMetadata, detailParams } from "@/components/detail"

type Props = { params: { id: string } }

export function generateStaticParams() {
  return detailParams("education")
}

export function generateMetadata({ params }: Props): Metadata {
  return detailMetadata("education", params.id)
}

export default function Page({ params }: Props) {
  return <Detail kind="education" id={params.id} />
}
