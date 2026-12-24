import data from "@/data/figures/zones.json"

/** left, top, right and bottom of the map, in its units */
export const MAP = data.box

/** The seven zones of the market. The errors are in euros per megawatt hour one hour ahead: of the model, and of the price of a week before. */
export const ZONES = data.zones.map((z) => ({
  id: z.id,
  name: z.name,
  model: z.mae,
  naive: z.mae / z.rmae,
  /** percent of the error that the model removes, and the height up to which that makes the zone green */
  removed: Math.round((1 - z.rmae) * 100),
  level: z.level,
}))
