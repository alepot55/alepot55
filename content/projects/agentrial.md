## A comma makes a correct answer fail

::figure answers

This is one recorded session of a small agent on Claude 3 Haiku, with seven tests of 20 trials each. The model gets 247 x 18 right every time. In 6 trials of 20 it writes 4,446, and the test accepts only 4446. A single trial would most likely have passed and hidden the fault in the test.

## A test that always passed can still fail

::figure interval

After 20 passes out of 20, the true pass rate can still be 84 percent. agentrial reports the Wilson interval, a range for the true rate. It stays valid with few trials or a rate near 100 percent. Published work has measured swings of up to 15 percent in accuracy between identical runs, even at temperature zero, the setting with the least randomness ([Atil et al., 2024](https://arxiv.org/abs/2408.04667)).

## What each statistic tells

| Statistic | What it tells |
| --- | --- |
| Wilson interval | The range of the true pass rate |
| Fisher's exact test, with Benjamini-Hochberg | The step where the failing trials act differently. In this run it finds none, in any of the 3 tests with failures |
| CUSUM, Page-Hinkley, Kolmogorov-Smirnov | Whether the agent in production has drifted from what was tested |

## Tests are written in YAML or Python

The tests run on your own machine, and there is a GitHub Action. agentrial connects to agents built with LangGraph, CrewAI, AutoGen and the OpenAI Agents SDK. It also works out the cost of each test from its tokens.
