import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "perivallon-thesis",
  label: "Landfills from a satellite",
  title: "Landfills from a satellite",
  meta: "2026",
  summary: "Master's thesis: waste objects found go from 28 to 66 percent",
  brief:
    "This master's thesis finds landfills in coarse satellite images. The labels only say whether a place has waste, not where. The classifier learns next to a second model, which sees finer images. Search the tenth of the image it marks most: you find 66 percent of the waste objects, up from 28.",
  description:
    "This master's thesis finds illegal landfills in coarse satellite images, 120 cm per pixel. A classifier there points at squares 38 metres wide, and a typical heap of waste is 7.5. The classifier of the thesis learned next to a second model that sees the same places at 30 cm. Afterwards it has the coarse image alone. Search only the tenth of it that the model marks most, and you find 66 percent of the waste objects, up from 28.",
  tools: ["Python", "PyTorch", "Swin Transformer"],
  note: "Private code",
}

export default facts
