import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "atlas-mm",
  label: "atlas-mm",
  title: "atlas-mm: two market makers in a simulator",
  meta: "2026",
  summary: "A simulated exchange, and two programs that trade on it",
  brief:
    "A simulated exchange, and two programs that keep offering to buy and to sell on it. One follows the formula of Avellaneda and Stoikov, the other learned by reinforcement (PPO). The formula stays close to zero units for longer. In this run it loses 1.51 and PPO 37.67, where one unit costs about 100.",
  description:
    "A simulated exchange, and two programs that keep offering to buy and to sell on it. One follows the formula of Avellaneda and Stoikov, the other learned by reinforcement (PPO). The more units they hold, the more a change of price can cost. The formula stays within 5 units for 86 percent of the run, PPO for 39. Both lose money in this run: the formula 1.51 and PPO 37.67, where one unit costs about 100. With three other seeds of its training PPO loses between 0.02 and 65.40.",
  tools: ["Python", "Z3 SMT Solver", "Gymnasium", "Stable-Baselines3"],
  links: [{ label: "Source", href: "https://github.com/alepot55/atlas-mm" }],
}

export default facts
