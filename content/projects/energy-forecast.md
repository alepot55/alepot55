## Since January 2025 each zone pays its own price

Italian buyers used to pay one national price. Now they pay the price of their zone, and there are seven. A model of the average would miss what each client is billed.

## A third of the error of last week's price, one hour ahead

The usual yardstick is the price at the same hour a week before. Over the last 60 days of real prices from ENTSO-E, held out from training, predicting the next hour leaves between 34 and 39 percent of that error.

| Zone | Error left | Zone | Error left |
| --- | --- | --- | --- |
| Calabria | 0.34 | Centre-North | 0.35 |
| South | 0.34 | Sardinia | 0.36 |
| Sicily | 0.34 | Centre-South | 0.39 |
| North | 0.35 | | |

One hour ahead is the easy horizon, because the hour before is already known.

## Six families of inputs

Past prices, their recent averages, demand net of wind and sun, the calendar, the price of gas, and the weather. The model is LightGBM, one per zone.

## Eight jobs keep it fed

Prices arrive every hour, weather and gas on their own schedules, and training runs again every Sunday at 03:00 UTC. ENTSO-E has published every 15 minutes since October 2025, so the prices are averaged back to hours before they are stored.

## Risk in 3 ways, on the same screen

Value at risk is computed by formula, from history and by simulation, and the portfolio is stressed against a gas spike, a surplus of renewables, congestion between north and south, and a cold winter. The client reads it in a React dashboard.
