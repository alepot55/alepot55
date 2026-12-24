/** The seven tests of the recorded agentrial run, in words. */
export const CASES: Record<string, string> = {
  "simple-math": "247 x 18",
  "capital-lookup": "Capital lookup",
  "multi-step-calculation": "Price with tax",
  "unit-conversion": "Unit conversion",
  "compound-reasoning": "Recipe for seven",
  "ambiguous-query": "Ambiguous query",
  "unnecessary-tool-call": "No tool needed",
}

const Z = 1.959964

export const percent = (v: number) => Math.round(v * 100)

/** the Wilson 95 percent interval agentrial reports */
export function wilson(k: number, n: number): [number, number] {
  const p = k / n
  const d = 1 + (Z * Z) / n
  const c = (p + (Z * Z) / (2 * n)) / d
  const h = (Z * Math.sqrt((p * (1 - p)) / n + (Z * Z) / (4 * n * n))) / d
  return [Math.max(0, c - h), Math.min(1, c + h)]
}
