import type { Achievement } from "@/lib/constants"

export const achievements: Achievement[] = [
  {
    id: "hpec-2026",
    title: "Paper, IEEE HPEC 2026",
    organization: "IEEE High Performance Extreme Computing Conference",
    date: "Sep 2026",
    summary: "Oral talk, published in IEEE Xplore in Dec 2026",
    description:
      "The Two Faces of Abstraction Regret: Control-Flow and Memory-Layout Limits of GPU DSLs on Irregular Automata. Single author, presented as an oral talk in the General Purpose GPU Computing session and published in IEEE Xplore (DOI 10.1109/HPEC72120.2026.11802060). The work grew out of a 2025 Advanced Computer Architectures course project with Francesco Poloni that Davide Conficconi and Filippo Del Nero (NECST Laboratory) proposed and supervised.",
    links: [{ label: "Paper, IEEE Xplore", href: "https://doi.org/10.1109/HPEC72120.2026.11802060" }],
  },
  {
    id: "airlab-competition",
    title: "AI Challenge, third place",
    organization: "Politecnico di Milano, AIRLab",
    date: "2025",
    summary: "3rd of 193 teams, Vision Transformer ensemble",
    description:
      "Custom Vision Transformer ensemble for medical image classification, in the Artificial Neural Networks Challenge.",
  },
  {
    id: "merit-scholarship",
    title: "Merit-Based Scholarship",
    organization: "Politecnico di Milano",
    date: "Dec 2025",
    summary: "Awarded Dec 2025 on grade average and credits earned",
    description:
      "Awarded on grade point average and credits earned during the MSc in Computer Science and Engineering.",
  },
  {
    id: "huawei-global-finalist",
    title: "Tech4Good Global Finalist",
    organization: "Huawei Technologies",
    date: "2024",
    summary: "National winner of 1, then the global finals in China",
    description:
      "Selected for the Seeds For The Future program. Led a team designing a computer vision prototype, won the national competition and advanced to the global finals in China.",
  },
]
