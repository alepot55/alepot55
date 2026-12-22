## 134,000 orders per second, in plain Python

The book matches by price and then by time, and takes limit orders, market orders and cancellations. Prices follow a volatility model, GARCH(1,1), and background traders arrive at random. 85 tests cover the engine.

## The formula drifts back to flat, the learner sits at its limits

Avellaneda and Stoikov solved the problem in 2008: when you hold too much, lower both of your prices, so the next trade is more likely a sale. PPO learned its own rule in 500,000 steps on the same simulator.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Fills | 284 | 1,424 | |
| Spread of the inventory | 7.19 | 22.40 | 40.97 |
| Final profit | -1.69 | -19.23 | -5.78 |

It is one seed. The two runs replay from the public code to the last digit.

## Nobody earns, and PPO loses more than quoting at random

It holds less than the random agent and pays for it. The reward explains why: the penalty for inventory averages about 5 per step and the profit about 0.01, so the agent learned to manage a penalty and hardly saw the money.

## Z3 proves 4 properties of a simplified model

Two concern the book: it never crosses, and older orders go first. Two concern the formula: the spread stays positive, and the price leans against the inventory. They hold for every input of the model, which is smaller than the engine; the engine itself is tested, not proved.
