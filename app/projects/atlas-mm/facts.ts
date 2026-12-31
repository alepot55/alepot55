import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "atlas-mm",
  label: "atlas-mm",
  title: "atlas-mm: the best a market maker can do",
  meta: "2026",
  summary: "The best way to trade in a measured market, computed exactly",
  brief:
    "A market maker keeps offering to buy and to sell. Here the market is measured from ten recorded days of a crypto future, and the best policy is computed from equations. It scores 4.0 ticks per hour, a known formula -51.4, and PPO learns not to trade. All of it assumes a rebate of 0.3 ticks per trade.",
  description:
    "A market maker keeps offering to buy and to sell. Here the market is measured from ten recorded days of a crypto future, and the best policy is computed from equations. It scores 4.0 ticks per hour, a known formula -51.4, and PPO learns not to trade. All of it assumes a rebate of 0.3 ticks per trade. On recorded days, measured again every day, it made 4.1 ticks per hour in October 2023 and lost 1.9 in November, the month kept for the test.",
  tools: ["Python", "Z3 SMT Solver", "PyTorch", "Numba", "SciPy", "Gymnasium"],
  links: [{ label: "Source", href: "https://github.com/alepot55/atlas-mm" }],
}

export default facts
