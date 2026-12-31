## A comma makes a correct answer fail

::figure answers

This is one recorded session of a small agent on Claude 3 Haiku, with seven tests of 20 trials each. A single trial would most likely have passed and hidden the fault in the test.

## A test that always passed can still fail

::figure interval

After 20 passes out of 20, the true pass rate can still be 84 percent. agentrial reports the Wilson interval, a range for the true rate, which is more accurate than the usual formula with few trials or a rate near 100 percent. Set a threshold, and it answers pass, fail, or unsure when the interval is on both sides. Published work has measured swings of up to 15 percent in accuracy between identical runs, even at temperature zero, the setting with the least randomness ([Atil et al., 2024](https://arxiv.org/abs/2408.04667)).

## A score can drop with nothing changed

::figure noise

On the 89 tasks of Terminal-Bench 2.0, with one trial for each, the second run of the same agent scores at least 2 points lower one time in three. agentrial compares two runs task by task, and calls the new one worse only if chance does not explain the drop: on these pairs, 1 or 2 times in 100. It reads the results of Inspect, promptfoo, Harbor and pytest, and from those of Anthropic's skill-creator it says [if a skill helps a coding agent](https://github.com/alepot55/agentrial#does-your-skill-help), or that the runs are too few to tell.

## It finds a drop that the total hides

::figure gate

A change can make an agent worse at one kind of request while the total stays flat. `agentrial gate` looks at every kind after each run, and says when to stop. It finds such a drop of 10 points about 60 times in 100, against 49 for [a gate published in December 2026](https://arxiv.org/abs/2612.45641), and lets a harmless change go after 6 runs instead of 10. The experiments are simulated, from the pass rates of a public study of agents for customer service.

## What each statistic tells

| Statistic | What it tells |
| --- | --- |
| Wilson interval | The range of the true pass rate |
| Fisher's exact test, with Benjamini-Hochberg | The step where the failing trials act differently. In this run it finds none, in any of the 3 tests with failures |
| An exact test over all the tests | Whether a new version is worse by more than chance |
| CUSUM, Page-Hinkley, Kolmogorov-Smirnov | Whether the agent in production has drifted from what was tested |

## Tests are written in YAML or Python

The tests run on your own machine, and there is a GitHub Action. agentrial connects to agents built with LangGraph, CrewAI, AutoGen, smolagents, Pydantic AI and the OpenAI Agents SDK. With most of them it also records the tokens.
