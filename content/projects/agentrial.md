## 247 x 18 passes 14 times of 20, because of a comma

::figure answers

This is one recorded session of a small agent on Claude 3 Haiku: seven tests, 20 trials each, 132 passes out of 140. The model gets 247 x 18 right every time, but in 6 trials of 20 it writes 4,446 and the test accepts only 4446, so the test is at fault. A single trial would most likely have passed and hidden it.

## 20 passes out of 20 still allow a true rate of 84 percent

::figure interval

agentrial reports the Wilson interval, which stays valid with few trials or a rate near 100 percent. Published work has measured swings of up to 15 percent in accuracy between identical runs, even at temperature zero, the setting with the least randomness ([Atil et al., 2024](https://arxiv.org/abs/2408.04667)).

## Three answers, and the statistics behind them

| Statistic | What it tells |
| --- | --- |
| Wilson interval | The range of the true pass rate |
| Fisher's exact test, with Benjamini-Hochberg | The step where the failing trials act differently. In this run it finds none, in any of the 3 tests with failures |
| CUSUM, Page-Hinkley, Kolmogorov-Smirnov | Whether the agent in production has drifted from what was tested |

## 450 tests, a price table for 45 models, and an MIT licence

Tests are written in YAML or Python and run on your own machine. It connects to agents built with LangGraph, CrewAI, AutoGen and the OpenAI Agents SDK, and the price table turns tokens into the cost of each test. There is a GitHub Action and a sidebar for VS Code.
