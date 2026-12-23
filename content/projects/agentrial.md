## 14 of 20 on one product, because of a comma

::figure runs

These are the trials of one recorded run of a small agent on Claude 3 Haiku: seven cases, 20 trials each, 132 passes out of 140. The model gets 247 x 18 right every time, but in 6 runs of 20 it writes 4,446 and the test expects 4446. A single run would most likely have shown that case green.

## 20 passes out of 20 still allow a true rate of 84 percent

::figure interval

agentrial reports the Wilson interval, which holds up when the count is small or the rate is near 100 percent. Published work has measured swings of up to 15 percent in accuracy between identical runs at temperature zero ([Atil et al., 2024](https://arxiv.org/abs/2408.04667)).

## Four outputs and the statistics behind them

| Statistic | Output |
| --- | --- |
| Wilson interval | The range of the true pass rate |
| Fisher's exact test, with Benjamini-Hochberg | The step where failing runs act differently |
| CUSUM, Page-Hinkley, Kolmogorov-Smirnov | Drift between production and what was tested |
| Reliability score, 0 to 100 | One number from six components, for a dashboard |

## 450 tests, a price table for 45 models, and an MIT licence

Cases are written in YAML or Python and run on your own machine. Adapters cover LangGraph, CrewAI, AutoGen and the OpenAI Agents SDK, and the price table turns tokens into cost per case. There is a GitHub Action and a sidebar for VS Code.
