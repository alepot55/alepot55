import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "music-genre-classification",
  label: "Music genres",
  title: "Naming the genre of a song",
  meta: "2025, measured again in 2026",
  summary: "Names the genre of a song, less often right for a new artist",
  brief:
    "A network names the genre of 82.3 percent of 2,000 clips, all from songs kept out of its training. It gets all 200 classical clips right and only 114 of the 200 rock clips. Measured again in 2026, the same network goes from 80.9 percent to 72.3 when the artists are new too.",
  description:
    "A network trained on GTZAN, a set of 1,000 songs, names the genre of 82.3 percent of 2,000 clips, all from songs kept out of its training. It gets all 200 classical clips right and only 114 of the 200 rock clips. Measured again in 2026, the same network goes from 80.9 percent to 72.3 when the artists are new too.",
  tools: ["Python", "TensorFlow", "Keras", "Scikit-learn"],
  links: [{ label: "Source", href: "https://github.com/alepot55/MGC-GTZAN" }],
}

export default facts
