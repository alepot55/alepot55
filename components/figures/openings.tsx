import type { ReactNode } from "react"
import { FIGURES } from "@/components/figures"
import { Concepts } from "@/components/figures/concepts"
import { Decoder } from "@/components/figures/decoder"
import { Italy } from "@/components/figures/italy"
import { Land } from "@/components/figures/land"
import { PastEnd } from "@/components/figures/past-end"
import { Session } from "@/components/figures/session"
import { Weeks } from "@/components/figures/weeks"

/**
 * The figure that opens the page of a work, where the page has room for more than the home page: something to choose, or
 * the same figure as large as the screen. Any other work opens on its figure in FIGURES.
 */
const LARGER: Record<string, ReactNode> = {
  pvsite: <Land />,
  "energy-forecast": <Italy />,
  agentrial: <Session />,
  ttsem: <PastEnd />,
  "flash-sae": <Decoder large />,
  "independent-work": <Weeks large />,
  "concepthub-ai": <Concepts large />,
}

export const opening = (id: string): ReactNode => LARGER[id] ?? FIGURES[id]
