## A year, rebuilt day by day

Every day of a year was forecast again from the data of the days before it and of that morning. These are not forecasts recorded live. Part of the model was chosen on the same year, and the test takes the data of each morning as if they had always arrived in time.

## What it reads and what it computes

| Part | What it does |
| --- | --- |
| Inputs | Past prices, demand, wind and sun from four weather models, the price of gas, the limits of the lines between zones, the auctions that close earlier that morning in Austria and Germany |
| Zones | The Italian market sets a price for each of seven, and a power plant is paid the price of its own. One model reads the seven together, and a second step corrects each |
| Models | LightGBM, which adds up the answers of small decision trees, with a share of a linear model. Estimated again every day on the latest data |
| Prices | Read every hour from ENTSO-E, the European association of grid operators. There is one for every 15 minutes, and they are averaged to hours |
| Forecast | For every zone and every hour, a middle value and a range around it |
| Risk | Value at risk, the loss that a set of contracts should rarely exceed, computed from what the same rule would have earned or lost on past days |
| Stress tests | A gas spike, a surplus of renewables, congestion between north and south, a peak of demand in the evening |

The client reads all of it in a dashboard in the browser.

Borders of the zones: ISTAT, from openpolis, CC BY 4.0.
