import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "verify-cbl",
  label: "Verify-CBL",
  title: "Verify-CBL",
  meta: "2026",
  summary: "Proves that COBOL and its Java copy agree, or finds where they differ",
  brief:
    "Compares a COBOL calculation with its Java translation. It proves that the two give the same amount on every input, or shows one where they are a cent apart. A square is a wrong line of Java: 10,000 random tests find the grey ones, and only this tool finds the green ones.",
  description:
    "Compares a COBOL calculation with its Java translation. It proves that the two give the same amount for every value the fields can hold, or shows an input where they differ, even by one cent. It can also write the line of Java, already proved. The figure tries one product on 100 amounts: move the rate, or pick an amount.",
  tools: ["Python", "Z3 SMT Solver", "LLM APIs", "Claude", "OpenAI API", "Ollama"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/verify-cbl" },
    { label: "Video", href: "https://youtu.be/2Tv3cGaI6PM" },
  ],
}

export default facts
