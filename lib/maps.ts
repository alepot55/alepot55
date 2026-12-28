import { base } from "@/lib/site"

/**
 * The maps whose parts the page colours by name, drawn by scripts/figures/list.py. The number goes up when a file gets other parts:
 * a browser keeps a file for ten minutes, and the new page cannot read the old one.
 */
export const map = (name: "province" | "italy") => `${base}/figures/${name}.svg?v=2`
