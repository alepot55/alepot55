import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "concepthub-ai",
  label: "ConceptHub",
  title: "ConceptHub",
  meta: "2024",
  summary: "Turned a book into a summary and a map of its ideas",
  description:
    "It turned the text of a book into a summary and a map of its ideas, with a language model. It also had a library with search, and quotes with notes to share.",
  tools: ["React", "TypeScript", "PostgreSQL", "Python", "FastAPI", "GCP", "Docker", "LLM APIs", "Gemini"],
  links: [{ label: "Site", href: "https://concepthub-chi.vercel.app/" }],
}

export default facts
