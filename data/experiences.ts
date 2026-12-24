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
      "I co-developed the prototype of a content-generation platform for fashion and luxury, to improve Fabriq, the BCG X product for personalization. Fabriq won Best Use of AI-driven Personalization at the 2026 A.I. Awards.",
    description:
      "I build AI agents and machine learning systems for clients. I co-developed the prototype of a content-generation platform for fashion and luxury, to improve Fabriq, the BCG X product for personalization.",
    links: [{ label: "Fabriq's 2026 A.I. Award", href: "https://www.cloud-awards.com/ai-awards/2026-winners" }],
    note: "Client names and results are confidential",
  },
  {
    id: "independent-work",
    title: "Lessons for university students",
    company: "Self-employed",
    period: "February 2022 to today",
    summary: "Python and algorithms for university students, since 2022",
    brief:
      "Python and algorithms, and the technical side of their theses. One square is one hour, for the first 800.",
    description:
      "Python and algorithms for university students, and the technical side of their theses. One square is one hour, for the first 800. As independent work I also built two systems for a renewable energy developer, pvsite and Energy Forecast IT.",
  },
  {
    id: "book-author",
    title: "A computer science textbook",
    company: "Author, for NLD Concorsi, Neldiritto Editore",
    period: "2025 to 2026",
    summary: "A textbook for Italian civil service exams",
    brief:
      "For people who sit Italian civil service exams, with commented quizzes. Each block is a part of the book, and its height is its number of pages.",
    description:
      "For people who sit Italian civil service exams: architecture, operating systems, algorithms, networks, databases, security and digital law, with commented quizzes for each.",
    links: [
      {
        label: "The book",
        href: "https://shop.enneditore.it/products/informatica-per-i-concorsi-pubblici-2026-manuale-di-teoria-e-quiz-commentati",
      },
    ],
  },
]
