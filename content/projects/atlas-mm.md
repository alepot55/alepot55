## 134,000 orders per second, in plain Python

::figure order-book

The book matches by price and then by time, and takes limit orders, market orders and cancellations. Prices follow a volatility model, GARCH(1,1), and background traders arrive at random. Of the 85 tests, 23 are on the book and the matching.

## Holding 50 units, the formula lowers both of its prices by 12 cents

::figure quotes

Avellaneda and Stoikov solved the problem in 2008: when you hold too much, lower both of your prices, so the next trade is more likely a sale. The correction shrinks as the end of the run approaches.

## The formula holds 5 units or fewer for 85 percent of the run, PPO for 24

::figure held

The formula finishes at -51. PPO learned its own rule in 500,000 steps on the same simulator.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Fills | 284 | 1,424 | |
| Standard deviation of the inventory | 7.19 | 22.40 | 40.97 |
| Final profit | -1.69 | -19.23 | -5.78 |

It is one seed. The two runs replay from the public code to the last digit.

## PPO loses 19.23, more than quoting at random

::figure profit

PPO holds less inventory than the random agent and loses more. In the reward, the inventory penalty averages about 5 per step and the profit about 0.01, so training mostly reduced the penalty.

## Z3 checks four properties of a simplified model

Two concern the book: it never crosses, and the better price fills first. Two concern the formula: the spread stays positive, and the price leans against the inventory. The matching rule is written into the model, so its check only rules out contradictions. The engine itself is larger than the model, and is tested.
