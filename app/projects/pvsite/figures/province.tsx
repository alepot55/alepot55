import type { ReactNode } from "react"
import { base } from "@/lib/site"

/** a quarter of the cells each, from the least usable land to the most */
const STEPS = ["fill-out-1", "fill-out-2", "fill-out", "fill-out-4"]
export const FILE = `${base}/figures/province.svg`

/**
 * The province of Viterbo on a grid of 600 metres: all of it, and in four steps of green the land that
 * comes through. Drawn by scripts/figures/list.py. The green is a sheet of its own, so that the first screen
 * can slide it in from the west.
 */
export function Province() {
  return (
    <div className="relative" data-part="picture" aria-hidden="true">
      <Sheet>
        <use href={`${FILE}#base`} className="fill-field" />
      </Sheet>
      <div className="kept">
        <Sheet>
          {STEPS.map((tone, i) => (
            <use key={tone} href={`${FILE}#kept${i + 1}`} className={tone} />
          ))}
        </Sheet>
      </div>
    </div>
  )
}

function Sheet({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 147 129" className="block h-auto w-full" shapeRendering="crispEdges">
      {children}
    </svg>
  )
}
