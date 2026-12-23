import type { Experience } from "@/lib/types"

export const experiences: Experience[] = [
  {
    id: "bcg-x",
    title: "AI systems for clients, at BCG X",
    company: "Forward Deployed AI Engineer, BCG X",
    period: "April 2026 to today",
    summary: "Forward Deployed AI Engineer in Milan since April 2026",
    // the first screen has said what he does for clients: here is what he built
    brief:
      "A content-generation platform for fashion and luxury, built with a team to improve Fabriq, the BCG X product for personalization. Fabriq won Best Use of AI-driven Personalization at the 2026 A.I. Awards.",
    description:
      "I work with enterprise clients on generative AI, from the first conversation until the system is in use. One of the systems is a content-generation platform for fashion and luxury, built with a team to improve Fabriq, the BCG X product for personalization.",
    links: [{ label: "Fabriq's 2026 A.I. Award", href: "https://www.cloud-awards.com/ai-awards/2026-winners" }],
    note: "Client names and results are confidential",
  },
  {
    id: "independent-work",
    title: "800+ hours of teaching",
    company: "Self-employed",
    period: "February 2022 to today",
    summary: "800+ hours taught to university students since 2022",
    brief:
      "Machine learning, Python and algorithms for university students, and the technical side of their theses. One square is one hour, for the first 800.",
    description:
      "I have taught machine learning, Python and algorithms to university students since 2022, and supervised the technical side of their theses. One square is one hour, for the first 800. I also built two systems for a renewable energy developer, pvsite and Energy Forecast IT.",
  },
  {
    id: "book-author",
    title: "A computer science manual",
    company: "Author, for NLD Concorsi, Neldiritto Editore",
    period: "2025 to 2026",
    summary: "432 pages for Italian public-sector exams, 2026",
    brief:
      "432 pages for people who sit Italian public-sector exams, with commented quizzes. Each block is a part of the book, and its height is its number of pages.",
    description:
      "432 pages for people who sit Italian public-sector exams: architecture, operating systems, algorithms, networks, databases, security and digital law, with commented quizzes for each.",
    links: [
      {
        label: "The book",
        href: "https://shop.enneditore.it/products/informatica-per-i-concorsi-pubblici-2026-manuale-di-teoria-e-quiz-commentati",
      },
    ],
  },
]
