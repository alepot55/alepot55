## Closer than yesterday's price from the third day on

For every zone and every hour the forecast gives a middle value and a range around it. The simplest alternative is to repeat the price of the day before. On the first day that still does better than the model. From the third day on the model is ahead, in all seven zones. The map and the bars on this page show the next hour only.

## Seven zones, each with its own price

The Italian market sets a price for each of seven zones, and a power plant is paid the price of its own. A forecast of the national average would miss it, so each zone has its own models.

## One hour ahead, the easiest test

::figure errors

This is the test on the map. The price of the hour before is known, and the auction of the day before has already fixed the price to forecast. Compared with the price at the same hour a week earlier, the model removes 61 to 66 percent of the error. The test covers 60 days of real prices kept out of the training.

## What it reads and what it computes

| Part | What it does |
| --- | --- |
| Inputs | Past prices and their recent averages, demand net of wind and sun, the calendar, the price of gas, the weather |
| Models | LightGBM, which adds up the answers of small decision trees. Each zone has its own, trained again every Sunday |
| Prices | Read every hour from ENTSO-E, the European association of grid operators. There is one for every 15 minutes, and they are averaged to hours |
| Risk | Value at risk, the loss that a set of contracts should rarely exceed, computed by formula, from history and by simulation |
| Stress tests | A gas spike, a surplus of renewables, congestion between north and south, a cold winter |

The client reads all of it in a dashboard in the browser.
