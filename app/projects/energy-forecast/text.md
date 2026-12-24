## Closer than the last known price from day three on

The simplest forecast repeats the last day of known prices. On the first day it does better than the model. No auction has fixed the prices of the third day yet, and there the model's error is smaller in all seven zones.

## What it reads and what it computes

| Part | What it does |
| --- | --- |
| Inputs | Past prices and their recent averages, demand net of wind and sun, the calendar, the price of gas, the weather |
| Zones | The Italian market sets a price for each of seven, and a power plant is paid the price of its own. So each zone has its own models |
| Models | LightGBM, which adds up the answers of small decision trees, trained again every Sunday |
| Prices | Read every hour from ENTSO-E, the European association of grid operators. There is one for every 15 minutes, and they are averaged to hours |
| Forecast | For every zone and every hour, a middle value and a range around it |
| Risk | Value at risk, the loss that a set of contracts should rarely exceed, computed by formula, from history and by simulation |
| Stress tests | A gas spike, a surplus of renewables, congestion between north and south, a cold winter |

The client reads all of it in a dashboard in the browser.
