## In the measured market only the computed policy earns

The market is DOGEUSDT, a crypto future on Binance, measured from ten days of October 2023. A tick is the smallest step of its price. The score is the profit minus a penalty for the units held, computed from equations over all 395,136 states of the market.

| Policy | Score, ticks per hour |
| --- | --- |
| Best possible | +4.0 |
| PPO, five trainings | 0.0 |
| Formula of Avellaneda and Stoikov | -51.4 |
| Always an order on both sides | -97.2 |

PPO learns by trial. It learns not to trade, which scores zero.

## It earns only if the exchange pays a rebate

::figure rebates

Some exchanges pay a market maker a little for each trade. The table assumes 0.3 ticks, half of a hundredth of a percent of the price. At 0.2 or less, the best policy is hardly ever to trade.

## On recorded days it has to be measured again

::figure days

Played on 60 recorded days, the policy measured once loses when the market changes, after 23 October. Measured again every day, it made 4.1 ticks per hour in October. In November, the month kept for the test, it lost 1.9.

## Without two details the model promised a false profit

A first model promised 179 ticks per hour, and on the days it was measured on its policy lost 25. After a trade of three lots or more, the next move of the price is against the order just filled 86 percent of the time. A new queue is short only for a moment. The model now has both.

## Z3 checks the exchange for every price and quantity

::figure order-book

The best price trades first, and at one price the oldest order. Z3 is a solver that can prove a statement for every input. It runs the code of the exchange with unknown prices and quantities, and the rules hold for all 4,544 sequences of 5 messages.
