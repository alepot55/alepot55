import data from "@/data/figures/zones.json"

/** left, top, right and bottom of the map, in its units */
export const MAP = data.box

/** The seven zones of the market. The errors are in euros per megawatt hour, on average over a year: of the model, of the price of the day before and of the one of a week before. */
export const ZONES = data.zones.map((z) => ({
  ...z,
  /** percent of the error of the day before's price that the model removes. `level` is the height up to which that makes the zone green */
  removed: Math.round((1 - z.model / z.day) * 100),
}))

/** the same over the seven zones */
export const MEAN = Object.fromEntries((["model", "day", "week"] as const).map((k) => [k, ZONES.reduce((sum, z) => sum + z[k], 0) / ZONES.length])) as Record<"model" | "day" | "week", number>
