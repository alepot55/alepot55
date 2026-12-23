## More than 100,000 orders per second, in plain Python

::figure order-book

The order book is the list of open offers to buy and to sell. The best price trades first, and at the same price the oldest order. The price moves by a standard model (GARCH), and other traders arrive at random. On a shared server the benchmark gives between 114,000 and 196,000 orders per second. Of the 90 tests, 23 are on the book and the matching.

## Holding 10 units, the formula lowers both of its prices by 8 cents

::figure quotes

A market maker always offers to buy and to sell, and risks being left with goods whose price falls. The formula of Avellaneda and Stoikov, from 2008, lowers both prices when you hold too much, so the next trade is more likely a sale.

## The formula holds 5 units or fewer for 86 percent of the run, PPO for 39

::figure inventory

PPO learned its own rule in 500,000 steps on the same simulator. For most of its first 1,500 steps it buys 5 units and sells them at the next one, the grey block. After step 2,477 it holds -30 and trades no more. The formula corrects less and less as the end comes near, and ends at -51.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Trades | 370 | 2,488 | 688 |
| Standard deviation of the units held | 7.27 | 15.17 | 42.49 |
| Final profit | -1.51 | -37.67 | -5.70 |

It is one run of each, on the same market. The first published run counted only part of the trades, and there PPO ended at -19.23: [what I corrected](https://github.com/alepot55/atlas-mm/pull/3).

## PPO ends between -0.02 and -65.40, depending on the seed of its training

::figure profit

| Seed of the training | Final profit | Trades | Ahead of random quotes |
| --- | --- | --- | --- |
| 42, in the figure | -37.67 | 2,488 | 0 of 11 |
| 100 | -65.40 | 4,250 | 0 of 11 |
| 200 | -0.55 | 186 | 11 of 11 |
| 300 | -0.02 | 59 | 10 of 11 |

The settings are the same. Profit and trades are on the market of the figure, and the last column adds ten more markets. PPO is trained to earn a profit and to pay a penalty for what it holds. In the figure the penalty averages about 5 per step and the profit moves by 0.02, so what it holds weighs more than what it loses.

## Z3 checks four properties of a simplified model

Z3 is a solver that can prove a statement for every input. Two properties concern the book: the best offer to buy stays below the best offer to sell, and the better price trades first. Two concern the formula: it sells above the price at which it buys, and it lowers its prices when it holds too much. The rule on the better price and the book after a trade are written into the model, so there the check only rules out contradictions. The engine is larger, and has tests.
