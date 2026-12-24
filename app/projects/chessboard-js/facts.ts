import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "chessboard-js",
  label: "Chessboard.js",
  title: "Chessboard.js",
  meta: "2024 to 2026",
  summary: "A chess board for web pages, on npm",
  description:
    "A chess board for web pages: it refuses an illegal move and recognises checkmate. This is the published package, and you can play a move.",
  tools: ["JavaScript", "npm", "Rollup", "Jest"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/Chessboard.js" },
    { label: "npm", href: "https://www.npmjs.com/package/@alepot55/chessboardjs" },
  ],
}

export default facts
