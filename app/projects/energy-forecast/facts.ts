import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "energy-forecast",
  label: "Energy Forecast IT",
  title: "Energy Forecast IT",
  meta: "Independent work, for a renewable energy developer",
  summary: "Power prices for the 7 Italian zones, 96 hours ahead, every day",
  brief:
    "Built for the same developer, who reads it in a dashboard. Every day it forecasts 96 hours of power prices in Italy's seven zones, with a range around each, and computes the risk of a set of contracts. From the third day on it is closer than the last known price, in all seven zones.",
  description:
    "I built it for a renewable energy developer. Every day it forecasts the next 96 hours of power prices in Italy's seven zones, each with its own models. From the third day on it is closer than the last known price, in all seven zones. The map shows the easiest test, the next hour, whose price the auction of the day before has already fixed. Green is the share of the error the model removes, compared with the price of a week before.",
  tools: ["Python", "LightGBM", "TimescaleDB", "SQL", "FastAPI", "Celery", "React", "Docker"],
  note: "Private code, delivered to the client",
}

export default facts
