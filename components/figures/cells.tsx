/** `n` squares of one tone, for a grid that the figure lays out */
export const cells = (n: number, tone: string) => Array.from({ length: n }, (_, i) => <span key={`${tone}${i}`} className={`aspect-square ${tone}`} />)
