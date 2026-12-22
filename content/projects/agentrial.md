## 14 of 20 on simple maths, for an agent that passed the first time

The figure is a recorded run of a small agent on Claude 3 Haiku: seven cases, 20 trials each, 132 passes out of 140. Six cases look solid. The one that looks easiest fails 30 percent of the time, and a single run would most likely have shown it green.

## 20 passes out of 20 still allow a true rate of 84 percent

agentrial reports the Wilson interval, which stays honest when the count is small or the rate is near 100 percent. Published work has measured swings of up to 15 percent in accuracy between identical runs at temperature zero ([Atil et al., 2024](https://arxiv.org/abs/2408.04667)).

## Four statistics, each for one question

| Statistic | Question |
| --- | --- |
| Wilson interval | Where is the true pass rate? |
| Fisher's exact test, with Benjamini-Hochberg | At which step do failing runs act differently? |
| CUSUM, Page-Hinkley, Kolmogorov-Smirnov | Has production drifted from what was tested? |
| Reliability score, 0 to 100 | One number from six components, for a dashboard |

## 450 tests, and nothing leaves the machine

Cases are written in YAML or Python. Adapters cover LangGraph, CrewAI, AutoGen and the OpenAI Agents SDK, and a price table for 45 models turns tokens into cost per case. There is a GitHub Action and a sidebar for VS Code, under the MIT licence.
