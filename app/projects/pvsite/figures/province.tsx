import type { ReactNode } from "react"
import { base } from "@/lib/site"

/** a quarter of the green cells each, from the least usable land to the most */
export const STEPS = ["fill-out-1", "fill-out-2", "fill-out", "fill-out-4"]
const SHADES = ["bg-out-1", "bg-out-2", "bg-out", "bg-out-4"]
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

/** the four steps in a row, for the key of a map */
export function Shades({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex gap-[2px] ${className}`} aria-hidden="true">
      {SHADES.map((tone) => (
        <span key={tone} className={`h-3 w-3 ${tone}`} />
      ))}
    </span>
  )
}

/** the name of the lake, in its middle, where the map is large enough to hold it */
export function Lake({ className = "left-[44%] top-[34.6%]" }: { className?: string }) {
  return (
    <span className={`narrow absolute hidden -translate-x-1/2 -translate-y-1/2 text-center text-data leading-[1.15] text-mute lg:block ${className}`}>
      Lake
      <br />
      Bolsena
    </span>
  )
}

function Sheet({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 147 129" className="block h-auto w-full" shapeRendering="crispEdges">
      {children}
    </svg>
  )
}
