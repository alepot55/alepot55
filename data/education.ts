import type { Education } from "@/lib/constants"

export const education: Education[] = [
  {
    id: "msc-computer-engineering",
    degree: "MSc in Computer Science and Engineering",
    institution: "Politecnico di Milano",
    period: "2024 to 2026",
    summary: "110/110, Artificial Intelligence track, December 2026",
    description:
      "Artificial Intelligence track, on a merit scholarship. The thesis teaches a classifier of 120 cm satellite images to point at illegal landfills, with 30 cm images used during training only.",
    highlights: [
      { value: "110/110", label: "final grade", note: "December 2026" },
      { value: "3rd of 193", label: "AIRLab challenge", note: "medical image classification, 2025" },
      { value: "2025", label: "merit scholarship", note: "on grade average and credits earned" },
    ],
  },
  {
    id: "bsc-computer-engineering",
    degree: "BSc in Computer Engineering",
    institution: "Sapienza University of Rome",
    period: "2021 to 2024",
    summary: "110/110 cum laude, Honours Programme, 2024",
    description:
      "Honours Programme, which adds graduate-level coursework to the degree. The thesis rebuilds rooms from ordinary RGB video as a cloud of 3D Gaussians.",
    highlights: [
      { value: "110/110", label: "cum laude", note: "2024" },
      { value: "2024", label: "Honours Programme", note: "graduate-level coursework beside the degree" },
    ],
  },
]
