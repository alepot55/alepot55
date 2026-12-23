## More than 100,000 orders per second, in plain Python

::figure order-book

The order book is the list of open offers to buy and to sell. The best price trades first, and at the same price the oldest order. The price moves by a standard model (GARCH), and other traders arrive at random. The benchmark gave 134,000 orders per second in February 2026, and between 114,000 and 196,000 on a shared server in December. Of the 90 tests, 23 are on the book and the matching.

## Holding 10 units, the formula lowers both of its prices by 8 cents

::figure quotes

A market maker always offers to buy and to sell, and risks being left with goods whose price falls. The formula of Avellaneda and Stoikov, from 2008, lowers both prices when you hold too much, so the next trade is more likely a sale.

## The formula holds 5 units or fewer for 86 percent of the run, PPO for 39

::figure held

PPO learned its own rule in 500,000 steps on the same simulator. For most of the first 1,500 steps it buys 5 units at one step and sells them at the next. After step 2,477 it holds -30 and trades no more.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Trades | 370 | 2,488 | 688 |
| Standard deviation of the units held | 7.27 | 15.17 | 42.49 |
| Final profit | -1.51 | -37.67 | -5.70 |

It is one run of each, on the market of seed 42. On seeds 0 to 9 too the formula stays within 5 units longer. The first published run, of February 2026, lost count of part of the trades, so PPO was trained again and all three were run again.

## PPO loses more than quoting at random, on 11 markets of 11

::figure profit

On ten other markets, seeds 0 to 9, PPO loses between 43.61 and 98.36 and ends last each time. It was trained to earn a profit and to pay a penalty for what it holds. In the run above the penalty averages about 5 per step and the profit moves by 0.02, so what it holds weighs more than what it loses.

PPO was trained once, and another training gives another result. The first published model, trained with the same settings before the correction, ends the corrected run at -6.81, and ahead of the random agent on six of the other ten.

## Z3 checks four properties of a simplified model

Z3 is a solver that can prove a statement for every input. Two properties concern the book: the best offer to buy stays below the best offer to sell, and the better price trades first. Two concern the formula: it sells above the price at which it buys, and it lowers its prices when it holds too much. The rule on the better price is written into the model, and so is the book after an order trades. There the check only rules out contradictions. The engine is larger than the model, and is covered by tests.
