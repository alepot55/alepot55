import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "verify-cbl",
  label: "Verify-CBL",
  title: "Verify-CBL",
  meta: "2026",
  summary: "Finds amounts that COBOL and its Java copy round differently",
  brief:
    "When COBOL rounds to the nearest cent and its Java translation truncates, the program can be one cent off. This tool looks for an input where the two disagree, first with the Z3 solver, then with random inputs. The squares are its 42 test cases.",
  description:
    "When COBOL rounds to the nearest cent and its Java translation truncates, the program can be one cent off. This tool translates one COBOL statement to Java with a language model, then looks for an input where the two disagree: first with the Z3 solver, which can also prove that there is none, and then, if Z3 runs out of time, with random inputs. The figure tries one product on 100 amounts: move the rate, or pick an amount.",
  tools: ["Python", "Z3 SMT Solver", "LLM APIs", "Claude", "OpenAI API", "Ollama"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/verify-cbl" },
    { label: "Video", href: "https://youtu.be/2Tv3cGaI6PM" },
  ],
}

export default facts
