import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "pvsite",
  label: "pvsite",
  title: "pvsite: where a solar plant may go",
  meta: "Independent work, for a renewable energy developer",
  summary: "Finds the land where Italian law allows a solar plant",
  brief:
    "Built for a renewable energy developer. It checks every parcel of a province against the law on solar plants and ranks what is left on a map. The client also uses an assistant built on a language model. It reads the data, moves the map and writes notes that can be undone or must be confirmed.",
  description:
    "I built pvsite for a renewable energy developer looking for land. Italian law opens only certain land to ground-mounted solar. pvsite checks every parcel of a province against it, ranks what is left, and shows it on a map in the browser, with a report for each parcel and an assistant built on a language model. In the province of Viterbo 677,534 parcels go in and 45,728 come out.",
  tools: ["Python", "GeoPandas", "Shapely", "DuckDB", "FastAPI", "LLM APIs", "TypeScript", "MapLibre GL", "Docker"],
  note: "Private code, delivered to the client",
}

export default facts
