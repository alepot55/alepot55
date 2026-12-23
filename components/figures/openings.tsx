import type { ReactNode } from "react"
import { FIGURES } from "@/components/figures"
import { Italy } from "@/components/figures/italy"
import { Land } from "@/components/figures/land"
import { Session } from "@/components/figures/session"

/**
 * The figure that opens the page of a work, where the page has room for more than the home page: something to choose, or
 * a second reading beside the first. Any other work opens on its figure in FIGURES.
 */
const LARGER: Record<string, ReactNode> = {
  pvsite: <Land />,
  "energy-forecast": <Italy />,
  agentrial: <Session />,
}

export const opening = (id: string): ReactNode => LARGER[id] ?? FIGURES[id]
