## The best price trades first

::figure order-book

The order book is the list of open offers to buy and to sell. At the same price, the oldest order trades first. The price moves by a standard model (GARCH), and other traders arrive at random.

## When it holds too much, the formula lowers both prices

::figure quotes

A market maker keeps offering to buy and to sell, and risks being left with goods whose price falls. The formula of Avellaneda and Stoikov, from 2008, lowers both prices when you hold too much. The next trade is then more likely a sale. Holding 10 units, it lowers them by 8 cents.

## The formula stays near zero units for longer

PPO learned its own rule in 500,000 steps on the same simulator. For most of its first 1,500 steps it buys 5 units and sells them at the next one. After step 2,477 it holds -30 (30 more sold than bought) and trades no more. The formula corrects less and less towards the end, and finishes at -51.

| Over 5,000 steps | Formula | PPO | Random quotes |
| --- | --- | --- | --- |
| Trades | 370 | 2,488 | 688 |
| Standard deviation of the units held | 7.27 | 15.17 | 42.49 |
| Final profit | -1.51 | -37.67 | -5.70 |

It is one run of each, on the same market. The first published run counted only part of the trades, and [pull request 3](https://github.com/alepot55/atlas-mm/pull/3) corrected it. The tests of the repository now run the three again, and fail if a profit or a number of trades changes.

## PPO's loss depends on the seed of its training

::figure profit

| Seed of the training | Final profit | Trades | Ahead of random quotes |
| --- | --- | --- | --- |
| 42, in the figure | -37.67 | 2,488 | 0 of 11 |
| 100 | -65.40 | 4,250 | 0 of 11 |
| 200 | -0.55 | 186 | 11 of 11 |
| 300 | -0.02 | 59 | 10 of 11 |

The seed is the number that starts the random choices, and the other settings are the same. Profit and trades are on the market of the figure. The last column adds ten more markets.

On the market of the figure, PPO with seeds 200 and 300 loses less than the formula, and trades less. Over the 11 markets it ends ahead of the formula in 7, with either seed.

## Z3 checks four properties of a simplified model

Z3 is a solver that can prove a statement for every input. In the book, the best offer to buy stays below the best offer to sell, and the better price trades first. The formula sells above its buying price, and lowers both prices when it holds too much. Of the two rules on the book, part of the first and all of the second are written into the model. The engine itself, which is larger, has tests.
