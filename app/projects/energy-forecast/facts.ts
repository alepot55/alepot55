import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "energy-forecast",
  label: "Energy Forecast IT",
  title: "Energy Forecast IT",
  meta: "Independent work, for a renewable energy developer",
  summary: "The next day's power prices in Italy's 7 zones, before the auction",
  brief:
    "Built for the same developer, who reads it in a dashboard. Every morning it forecasts the next day's power prices in Italy's seven zones, hour by hour, before the auction sets them. Over a year rebuilt day by day, its error is 39 percent smaller than that of the price of the day before.",
  description:
    "I built it for a renewable energy developer. Every morning it forecasts the next day's power prices in Italy's seven zones, hour by hour, before the auction sets them. Over a year its average error is 12.7 euros per megawatt hour, against 20.9 for the price of the day before and 26.5 for the price of a week before. Green is the share of the error the model removes, compared with the price of the day before.",
  tools: ["Python", "LightGBM", "TimescaleDB", "SQL", "FastAPI", "Celery", "React", "Docker"],
  note: "Private code, delivered to the client",
}

export default facts
