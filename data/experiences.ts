import type { Experience } from "@/lib/constants"

export const experiences: Experience[] = [
  {
    id: "bcg-x",
    title: "AI systems for clients, at BCG X",
    company: "Forward Deployed AI Engineer, BCG X",
    period: "April 2026 to today",
    summary: "4 AI systems for enterprise clients, one now a product",
    description:
      "I work out with enterprise clients where generative AI is worth building, then I build it. Four systems since April 2026. The figure is one of them, a platform where an agent is described and comes out deployed: five parts are shared, so a new agent only brings its task, its tools and its checks.",
    highlights: [
      { value: "4", label: "systems", note: "agents, content, content generation, fraud" },
      { value: "6", label: "global luxury fashion brands", note: "on a content platform that began as one engagement" },
      { value: "5", label: "fraud models compared", note: "on one problem, with one evaluation" },
    ],
    links: [{ label: "BCG X", href: "https://www.bcg.com/x" }],
  },
  {
    id: "independent-work",
    title: "800 hours of teaching",
    company: "Self-employed",
    period: "February 2022 to today",
    summary: "800+ hours taught since 2022, one square per hour",
    description:
      "One square per hour. Machine learning, Python and algorithms for university students since 2022, and technical supervision of their theses. The same years include two systems for a renewable energy developer, pvsite and Energy Forecast IT.",
    highlights: [
      { value: "800+", label: "hours taught", note: "since February 2022" },
      { value: "2", label: "systems delivered", note: "to a small renewable energy developer" },
    ],
  },
  {
    id: "book-author",
    title: "A computer science manual",
    company: "NLD Concorsi, Neldiritto Editore",
    period: "2025 to 2026",
    summary: "432 pages for Italian public-sector exams, 2026",
    description:
      "432 pages for people sitting Italian public-sector exams: architecture, operating systems, algorithms, networks, databases, security and digital law, each with commented quizzes. Published in 2026.",
    highlights: [
      { value: "432", label: "pages", note: "theory and commented quizzes" },
      { value: "2026", label: "edition", note: "NLD Concorsi, Neldiritto Editore" },
    ],
    links: [
      {
        label: "The book",
        href: "https://shop.enneditore.it/products/informatica-per-i-concorsi-pubblici-2026-manuale-di-teoria-e-quiz-commentati",
      },
    ],
  },
]
