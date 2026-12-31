import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "agentrial",
  label: "agentrial",
  title: "agentrial: test an AI agent more than once",
  meta: "2026",
  summary: "Tells if a new version of an AI agent is really worse",
  brief:
    "A testing tool for AI agents, which can pass a test once and fail it the next time. It repeats each test and gives the pass rate with a 95 percent interval. After a change to the agent, it says if a drop is real and when to stop testing.",
  description:
    "A testing tool for AI agents, which can pass a test once and fail it the next time. It repeats each test and gives the pass rate with a 95 percent confidence interval. In this recorded run, after 3 trials 247 x 18 has passed every time and the price with tax has failed once. After 20 trials 247 x 18 has failed six times: the model wrote 4,446 and the test expected 4446, says the note written with the run. The results file has the failed check, not the answer.",
  tools: ["Python", "LLM APIs", "Claude", "GitHub Actions"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/agentrial" },
    { label: "PyPI", href: "https://pypi.org/project/agentrial/" },
    { label: "Test a skill in the browser", href: "https://alepot55.github.io/agentrial/" },
  ],
}

export default facts
