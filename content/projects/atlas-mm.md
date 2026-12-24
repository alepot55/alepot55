## The best price trades first

::figure order-book

The order book is the list of open offers to buy and to sell. At the same price, the oldest order trades first. The price moves by a standard model (GARCH), and other traders arrive at random.

## When it holds too much, the formula lowers both prices

::figure quotes

A market maker always offers to buy and to sell, and risks being left with goods whose price falls. The formula of Avellaneda and Stoikov, from 2008, lowers both prices when you hold too much. The next trade is then more likely a sale. Holding 10 units, it lowers them by 8 cents.

## The formula stays near zero units for longer

::figure inventory

PPO learned its own rule in 500,000 steps on the same simulator. For most of its first 1,500 steps it buys 5 units and sells them at the next one, the grey block. After step 2,477 it holds -30 (30 more sold than bought) and trades no more. The formula corrects less and less towards the end, and finishes at -51.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Trades | 370 | 2,488 | 688 |
| Standard deviation of the units held | 7.27 | 15.17 | 42.49 |
| Final profit | -1.51 | -37.67 | -5.70 |

It is one run of each, on the same market. The first published run counted only part of the trades, and there PPO ended at -19.23: [what I corrected](https://github.com/alepot55/atlas-mm/pull/3).

## PPO's loss depends on the seed of its training

::figure profit

| Seed of the training | Final profit | Trades | Ahead of random quotes |
| --- | --- | --- | --- |
| 42, in the figure | -37.67 | 2,488 | 0 of 11 |
| 100 | -65.40 | 4,250 | 0 of 11 |
| 200 | -0.55 | 186 | 11 of 11 |
| 300 | -0.02 | 59 | 10 of 11 |

The seed is the number that starts the random choices, and the other settings are the same. Profit and trades are on the market of the figure. The last column adds ten more markets.

PPO is trained to earn a profit, and it pays a penalty for what it holds. In the figure the penalty averages about 5 per step and the profit moves by 0.02, so what it holds weighs more than what it loses.

## Z3 checks four properties of a simplified model

Z3 is a solver that can prove a statement for every input. Two properties are about the book: the best offer to buy stays below the best offer to sell, and the better price trades first. Two are about the formula: it sells above its buying price, and lowers both prices when it holds too much.

The rule on the better price and the book after a trade are written into the model, so there the check only rules out contradictions. The engine itself is larger, and has tests.
