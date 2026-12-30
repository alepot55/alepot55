import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "foodwise",
  label: "Foodwise",
  title: "Foodwise",
  meta: "2024, rebuilt in 2026",
  summary: "Plans a week of meals from what is in the kitchen",
  brief:
    "Plans a week of meals from what is in the kitchen, so that less of it expires. Led the team that won Huawei's Tech4Good in Italy with the first version, in 2024.",
  description:
    "A web app that keeps track of the food at home, plans a week of meals so that less of it expires, and writes the shopping list. It works offline, in English and Italian. Led the team that won Huawei's Tech4Good in Italy with the first version, in 2024, and presented at the global finals in China.",
  tools: ["React", "Vite", "Tailwind CSS"],
  links: [
    { label: "Open the app", href: "https://alepot55.github.io/foodwise.github.io/" },
    { label: "Source", href: "https://github.com/alepot55/foodwise.github.io" },
  ],
}

export default facts
