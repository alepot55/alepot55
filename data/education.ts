import type { Education } from "@/lib/types"

export const education: Education[] = [
  {
    id: "msc-computer-engineering",
    degree: "MSc in Computer Science and Engineering",
    institution: "Politecnico di Milano",
    period: "2024 to 2026",
    grade: "110/110",
    summary: "110/110, Artificial Intelligence track, December 2026",
    description:
      "Artificial Intelligence track, on a merit scholarship. The thesis teaches a classifier of satellite images at 120 cm per pixel to point at illegal landfills, with images at 30 cm used during training only.",
  },
  {
    id: "bsc-computer-engineering",
    degree: "BSc in Computer Engineering",
    institution: "Sapienza University of Rome",
    period: "2021 to 2024",
    grade: "110/110 cum laude",
    summary: "110/110 cum laude, Honours Programme, 2024",
    description:
      "Honours Programme, which adds graduate-level coursework to the degree. The thesis rebuilds rooms from ordinary video as a cloud of small coloured blobs called 3D Gaussians.",
  },
]
