## 96 hours of prices every day, ahead of yesterday's price from the third day on

::figure days

For every zone and every hour the forecast is a middle value and a range around it. The simplest alternative is to repeat the price of the day before. On the first day that still does better than the model, and from the third day on the model is ahead in all seven zones. The map above and the bars below show the next hour only.

## Seven zones, each with its own price

The Italian market sets a price for each of seven zones, and a power plant is paid the price of its own. A forecast of the national average would miss it, so each zone has its own models.

## One hour ahead, the model removes 61 to 66 percent of the error of last week's price

::figure errors

This is the test on the map, and the easiest one. The price of the hour before is known, and the auction of the day before has already fixed this one. The comparison is the price at the same hour a week earlier, over 60 days of real prices kept out of the training. On average the forecast is off by 7.4 euros per megawatt hour in the north and by 10.5 in Sicily, the largest error of the seven.

## New prices every hour, new models every Sunday, risk computed in 3 ways

| Part | What it does |
| --- | --- |
| Inputs | Past prices and their recent averages, demand net of wind and sun, the calendar, the price of gas, the weather |
| Models | LightGBM, which adds up the answers of small decision trees. Each zone has its own, trained again every Sunday at 03:00 UTC |
| Prices | From ENTSO-E, the European association of grid operators, every hour. They come every 15 minutes, and are averaged back to hours |
| Risk | Value at risk, the loss that a set of contracts should rarely exceed, by formula, from history and by simulation |
| Stress tests | A gas spike, a surplus of renewables, congestion between north and south, a cold winter |

The client reads all of it in a dashboard in the browser.
