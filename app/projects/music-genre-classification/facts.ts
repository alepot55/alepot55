import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "music-genre-classification",
  label: "Music genres",
  title: "Naming the genre of a song",
  meta: "2025",
  summary: "A network that names the genre of a song, right on 82.3 percent",
  brief:
    "A network names the genre of 82.3 percent of 2,000 clips, all from songs kept out of its training. It gets all 200 classical clips right and only 114 of the 200 rock clips. The others it takes most often for country.",
  description:
    "A network trained on GTZAN, a set of 1,000 songs, names the genre of 82.3 percent of 2,000 clips, all from songs kept out of its training. It gets all 200 classical clips right and only 114 of the 200 rock clips. The others it takes most often for country.",
  tools: ["Python", "TensorFlow", "Keras", "Scikit-learn"],
  links: [{ label: "Source", href: "https://github.com/alepot55/MGC-GTZAN" }],
}

export default facts
