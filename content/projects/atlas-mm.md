## 134,000 orders per second, in plain Python

::figure order-book

The order book is the list of open offers to buy and to sell. The best price trades first, and at the same price the oldest order. It takes orders at a fixed price, orders at any price and cancellations. The market price moves by a standard model (GARCH), and other traders arrive at random. Of the 85 tests, 23 are on the book and the matching.

## Holding 10 units, the formula lowers both of its prices by 8 cents

::figure quotes

A market maker always offers to buy and to sell, and risks being left with goods whose price falls. The formula of Avellaneda and Stoikov, from 2008, lowers both prices when you hold too much, so the next trade is more likely a sale. The correction shrinks as the end of the run approaches.

## The formula holds 5 units or fewer for 85 percent of the run, PPO for 24

::figure held

The formula finishes at -51. PPO learned its own rule in 500,000 steps on the same simulator.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Trades | 284 | 1,424 | |
| Standard deviation of the units held | 7.19 | 22.40 | 40.97 |
| Final profit | -1.69 | -19.23 | -5.78 |

It is one run of each. The runs of the formula and of PPO replay from the public code to the last digit.

## PPO loses 19.23, more than quoting at random

::figure profit

PPO holds fewer units than the random agent and loses more money. It was trained to earn a profit and to pay a penalty for what it holds. The penalty averages about 5 per step and the profit about 0.01, so training mostly reduced the penalty.

## Z3 checks four properties of a simplified model

Z3 is a solver that can prove a statement for every input. Two properties concern the book: the best offer to buy stays below the best offer to sell, and the better price trades first. Two concern the formula: it sells above the price at which it buys, and it lowers its prices when it holds too much. The rule on the better price is written into the model, so that check only rules out contradictions. The engine is larger than the model, and is covered by tests.
