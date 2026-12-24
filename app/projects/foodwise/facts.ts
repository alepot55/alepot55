import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "foodwise",
  label: "Foodwise",
  title: "Foodwise",
  meta: "2024",
  summary: "An app against food waste, for Huawei's Tech4Good",
  brief:
    "An app that tracks what is in the kitchen and suggests what to cook before it expires. Led the team at Huawei's Tech4Good in 2024, which won in Italy and presented at the global finals in China.",
  description:
    "An app that keeps track of what is in the kitchen and when it expires, and suggests what to cook with it. Led the team at Huawei's Tech4Good in 2024, which won in Italy and presented at the global finals in China.",
  tools: ["React", "Vite", "Tailwind CSS"],
  links: [
    { label: "Prototype", href: "https://alepot55.github.io/foodwise.github.io/" },
    { label: "Source", href: "https://github.com/alepot55/foodwise.github.io" },
  ],
}

export default facts
