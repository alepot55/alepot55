import type { Achievement } from "@/lib/types"

export const achievements: Achievement[] = [
  {
    id: "hpec-2026",
    title: "Paper and oral talk, IEEE HPEC 2026",
    organization: "IEEE High Performance Extreme Computing Conference",
    date: "September 2026",
    description:
      "The Two Faces of Abstraction Regret: Control-Flow and Memory-Layout Limits of GPU DSLs on Irregular Automata. Sole author. The paper grew out of a 2025 course project with Francesco Poloni, proposed and supervised by Davide Conficconi and Filippo Del Nero at NECST Laboratory.",
    links: [{ label: "Paper on IEEE Xplore", href: "https://doi.org/10.1109/HPEC72120.2026.11802060" }],
  },
  {
    id: "airlab-competition",
    title: "Third of 193 teams, AIRLab challenge",
    organization: "Politecnico di Milano",
    date: "2025",
    description: "In this challenge of the neural networks course, teams classified medical images. The entry that came third was an ensemble of Vision Transformers.",
  },
  {
    id: "merit-scholarship",
    title: "Merit scholarship",
    organization: "Politecnico di Milano",
    date: "December 2025",
    description: "Awarded on grade average and credits earned during the MSc.",
  },
  {
    id: "huawei-global-finalist",
    title: "Tech4Good global finals, with Foodwise",
    organization: "Huawei Seeds for the Future",
    date: "2024",
    description: "Led the team that won the national competition and went to the global finals in China.",
  },
]
