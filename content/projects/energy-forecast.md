## Since January 2025 each zone pays its own price

Italian buyers used to pay one national price. Now they pay the price of their zone, and there are seven. A model of the average would miss what each client is billed.

## 96 hours of prices every day, with a range around each

The system forecasts four days for every zone, as a middle value and two bounds. On the first day, repeating the price of the day before still does better than the model. From the third day on the model is ahead in all seven zones.

## One hour ahead, a third of the error of last week's price is left

::figure errors

This is the test on the map. Over the last 60 days of real prices from ENTSO-E, held out from training, the model keeps between 34 and 39 percent of the error of the price at the same hour a week before. The mean absolute error is 7.4 EUR/MWh in the north and 10.5 in Sicily, the largest of the seven. At this horizon the hour before is known and the day-ahead auction has already fixed the price.

## Six families of inputs

Past prices, their recent averages, demand net of wind and sun, the calendar, the price of gas, and the weather. The model is LightGBM, one per zone.

## Eight scheduled jobs

Prices arrive every hour, weather and gas on their own schedules, and training runs again every Sunday at 03:00 UTC. ENTSO-E has published every 15 minutes since October 2025, so the prices are averaged back to hours before they are stored.

## Value at risk computed three ways

Value at risk is computed by formula, from history and by simulation. The portfolio is stressed against a gas spike, a surplus of renewables, congestion between north and south, and a cold winter. The client reads it in a React dashboard.
