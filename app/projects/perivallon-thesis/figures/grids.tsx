import { Key } from "@/components/figures/controls"
import { FOUND } from "./numbers"

// 115.2 metres of ground: three squares of the plain classifier, or twelve of the teacher
const GROUND = 115.2
export const COARSE = 38.4
export const FINE = 9.6
// the median object of the test set, and where it lies on this ground, in metres: any place would do
const HEAP = 7.5
const AT = { x: 58.6, y: 49.05 }

/** The square under the heap that a model can point at, in black. Where it is a small one, the large one of before stays in grey around it. */
export function Ground({ cell }: { cell: number }) {
  const lines: number[] = []
  for (let v = cell; v < GROUND - 1; v += cell) lines.push(v)
  const square = (side: number, tone: string) => <rect x={Math.floor(AT.x / side) * side} y={Math.floor(AT.y / side) * side} width={side} height={side} className={tone} />
  return (
    <svg viewBox={`0 0 ${GROUND} ${GROUND}`} className="block h-auto w-full" aria-hidden="true">
      <rect width={GROUND} height={GROUND} className="fill-field" />
      {cell < COARSE && square(COARSE, "fill-line")}
      {square(cell, "fill-ink")}
      <path d={lines.map((v) => `M${v} 0V${GROUND}M0 ${v}H${GROUND}`).join("")} className="stroke-paper" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <rect x={AT.x} y={AT.y} width={HEAP} height={HEAP} className="fill-out" />
    </svg>
  )
}

const SATELLITE = {
  rows: [
    { label: "120 cm images", from: FOUND.coarse.before, to: FOUND.coarse.after },
    { label: "60 cm images", from: FOUND.fine.before, to: FOUND.fine.after },
  ],
  teacher: FOUND.teacher,
  label: `Objects found in the top 10 percent of the map. At 120 cm, ${FOUND.coarse.before} percent before and ${FOUND.coarse.after} after. At 60 cm, ${FOUND.fine.before} before and ${FOUND.fine.after} after. The 30 cm teacher finds ${FOUND.teacher}.`,
}
const AERIAL = {
  rows: [
    { label: "Aerial images at 120 cm", from: 36, to: 53 },
    { label: "Moved to the satellite, not retrained", from: 24, to: 46 },
  ],
  label: "On aerial images at 120 cm recall goes from 36 to 53 percent. Moved to the satellite patches, 24 percent for the plain classifier and 46 with the added layer.",
}

/** share of the objects found in the top 10 percent of the map, before and after */
export function Recall({ on = "satellite" }: { on?: "satellite" | "aerial" }) {
  const { rows, label, teacher } = on === "aerial" ? { ...AERIAL, teacher: undefined } : SATELLITE
  return (
    <div>
      <div className="relative" role="img" aria-label={label}>
        <ul role="list" className={`space-y-5 pb-1 ${teacher ? "pt-7" : ""}`}>
          {rows.map((r) => (
            <li key={r.label}>
              <p className="narrow text-note">{r.label}</p>
              <div className="relative mt-1.5 h-9 bg-field">
                <span className="narrow absolute inset-y-0 left-0 flex items-center bg-ink pl-2.5 text-note text-paper" style={{ width: `${r.from}%` }}>
                  {r.from}%
                </span>
                <span
                  className="narrow absolute inset-y-0 flex items-center justify-end bg-out pr-2.5 text-note text-paper"
                  style={{ left: `${r.from}%`, width: `${r.to - r.from}%` }}
                >
                  {r.to}%
                </span>
              </div>
            </li>
          ))}
        </ul>
        {teacher && (
          <>
            <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${teacher}%` }} />
            <span className="narrow absolute top-0 -translate-x-full whitespace-nowrap pr-2 text-data" style={{ left: `${teacher}%` }}>
              The teacher, on 30 cm images: {teacher}%
            </span>
          </>
        )}
      </div>
      <Key className="mt-3" items={[["bg-ink", "found by the plain classifier"], ["bg-out", "found more after training next to the teacher"]]} />
    </div>
  )
}
