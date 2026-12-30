import type { ReactNode } from "react"
import { map } from "@/lib/maps"

/** a quarter of the green cells each, from the least usable land to the most */
const STEPS = ["fill-out-1", "fill-out-2", "fill-out", "fill-out-4"]
const SHADES = ["bg-out-1", "bg-out-2", "bg-out", "bg-out-4"]
export const FILE = map("province")

/** cells of the grid. The file with all of them is too large for the browser */
const [WIDE, HIGH] = [147, 129]

/**
 * the ground of the map: grey, with the lines between the towns, as wide as `seam` in cells. It is a whole sheet, and `Around` cuts it.
 * It is in the file with the rest: written in the page, it was a grey sheet until the file came
 */
export const Ground = ({ className = "fill-field", seam = 0.22 }: { className?: string; seam?: number }) => (
  <>
    <use href={`${FILE}#ground`} className={className} />
    <use href={`${FILE}#towns`} fill="none" className="stroke-paper" strokeWidth={seam} shapeRendering="auto" />
  </>
)

/** the green, over the ground */
export const Green = ({ tone = (_: number) => "" }: { tone?: (step: number) => string }) => STEPS.map((fill, i) => <use key={fill} href={`${FILE}#kept${i + 1}`} className={`${fill} ${tone(i)}`} />)

/** paper over all that is not land of the province, the lakes too: it cuts the ground and the cells on the true border */
export const Around = () => <use href={`${FILE}#sea`} className="fill-paper" fillRule="evenodd" shapeRendering="auto" />

/**
 * The province of Viterbo on a grid of 600 metres: all of it, and in four steps of green the land that comes through.
 * Drawn by scripts/figures/list.py. The green is a sheet of its own, so that the first screen can uncover it from the west.
 */
export function Province() {
  return (
    <div className="relative" data-part="picture" aria-hidden="true">
      <Sheet>
        <Ground />
      </Sheet>
      <div className="kept">
        <Sheet>
          <Green />
        </Sheet>
      </div>
      {/* a pixel over the edge too: the sheet ends in the middle of one */}
      <Sheet className="absolute inset-0 overflow-visible">
        <Around />
      </Sheet>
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
    <span data-over="" className={`narrow absolute hidden -translate-x-1/2 -translate-y-1/2 text-center text-data leading-[1.15] text-mute lg:block ${className}`}>
      Lake
      <br />
      Bolsena
    </span>
  )
}

function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDE} ${HIGH}`} className={`block h-auto w-full ${className}`} shapeRendering="crispEdges">
      {children}
    </svg>
  )
}
