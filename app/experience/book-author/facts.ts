import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "experience",
  id: "book-author",
  label: "Computer science textbook",
  title: "A computer science textbook",
  meta: "Author, for NLD Concorsi, Neldiritto Editore, 2025 to 2026",
  summary: "A textbook for Italian civil service exams",
  brief:
    "For people who sit Italian civil service exams, with commented quizzes. Each block is a part of the book, and its height is its number of pages.",
  description:
    "For people who sit Italian civil service exams: architecture, operating systems, algorithms, networks, databases, security and digital law, with commented quizzes for each.",
  links: [
    { label: "The book", href: "https://shop.enneditore.it/products/informatica-per-i-concorsi-pubblici-2026-manuale-di-teoria-e-quiz-commentati" },
  ],
}

export default facts
