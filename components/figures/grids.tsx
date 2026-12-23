/**
 * One 210 metre scene, twice, to scale. A classifier of 120 cm images reads it in cells of
 * 38.4 metres; the teacher's grid has cells of 9.6. The green square is the median object, 7.5
 * metres on a side.
 */
const SCENE = 210
const OBJECT = 7.5
const AT = { x: 126, y: 77.8 }

export function Grid({ cell }: { cell: number }) {
  const lines: number[] = []
  for (let v = cell; v < SCENE; v += cell) lines.push(v)
  const cx = Math.floor(AT.x / cell) * cell
  const cy = Math.floor(AT.y / cell) * cell
  return (
    <svg viewBox={`0 0 ${SCENE} ${SCENE}`} className="block h-auto w-full" aria-hidden="true">
      <rect width={SCENE} height={SCENE} className="fill-field" />
      <rect x={cx} y={cy} width={Math.min(cell, SCENE - cx)} height={Math.min(cell, SCENE - cy)} className="fill-ink" />
      <path
        d={lines.map((v) => `M${v} 0V${SCENE}M0 ${v}H${SCENE}`).join("")}
        className="stroke-paper"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <rect x={AT.x} y={AT.y} width={OBJECT} height={OBJECT} className="fill-out stroke-paper" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Grids() {
  return (
    <>
      <Two />
      <ul role="list" className="narrow mt-4 flex flex-wrap gap-x-7 gap-y-1 text-note">
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 bg-out" aria-hidden="true" />a typical heap of waste, 7.5 m wide
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3 w-3 bg-ink" aria-hidden="true" />the cell the model points at
        </li>
      </ul>
    </>
  )
}

function Two() {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:gap-10"
      role="img"
      aria-label="The same 210 metre scene cut in cells of 38.4 metres and in cells of 9.6 metres. A 7.5 metre object fills a small corner of the first cell and most of the second."
    >
      {[
        { cell: 38.4, text: "What a 120 cm classifier can point at: a cell of 38.4 m" },
        { cell: 9.6, text: "What the 30 cm teacher points at: a cell of 9.6 m" },
      ].map((g) => (
        <div key={g.cell}>
          <Grid cell={g.cell} />
          <p className="narrow mt-2 text-data sm:text-note">{g.text}</p>
        </div>
      ))}
    </div>
  )
}

const SATELLITE = {
  rows: [
    { label: "120 cm images", from: 0.28, to: 0.66 },
    { label: "60 cm images", from: 0.57, to: 0.79 },
  ],
  teacher: 0.82,
  label:
    "Objects found in the top 10 percent of the map. At 120 cm, 28 percent before and 66 after. At 60 cm, 57 before and 79 after. The 30 cm teacher finds 82.",
}
const AERIAL = {
  rows: [
    { label: "Aerial images at 120 cm", from: 0.36, to: 0.53 },
    { label: "Moved to the satellite, not retrained", from: 0.24, to: 0.46 },
  ],
  label: "On aerial images at 120 cm recall goes from 36 to 53 percent. Moved to the satellite patches, 24 percent for the baseline and 46 for the student.",
}

/** share of the objects found in the top 10 percent of the map, before and after */
export function Recall({ on = "satellite" }: { on?: "satellite" | "aerial" }) {
  const { rows, label, teacher } = on === "aerial" ? { ...AERIAL, teacher: undefined } : SATELLITE
  return (
    <div
      role="img"
      aria-label={label}
    >
      <div className="relative" aria-hidden="true">
        <ul role="list" className={`space-y-5 pb-1 ${teacher ? "pt-7" : ""}`}>
          {rows.map((r) => (
            <li key={r.label}>
              <p className="narrow text-note">{r.label}</p>
              <div className="relative mt-1.5 h-9 bg-field">
                <span className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${r.from * 100}%` }} />
                <span className="absolute inset-y-0 bg-out" style={{ left: `${r.from * 100}%`, width: `${(r.to - r.from) * 100}%` }} />
                <span className="narrow absolute inset-y-0 flex items-center pl-2.5 text-note text-paper">{Math.round(r.from * 100)}%</span>
                <span
                  className="narrow absolute inset-y-0 flex items-center justify-end pr-2.5 text-note text-paper"
                  style={{ left: `${r.from * 100}%`, width: `${(r.to - r.from) * 100}%` }}
                >
                  {Math.round(r.to * 100)}%
                </span>
              </div>
            </li>
          ))}
        </ul>
        {teacher && (
          <>
            <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${teacher * 100}%` }} />
            <span className="narrow absolute top-0 -translate-x-full whitespace-nowrap pr-2 text-data" style={{ left: `${teacher * 100}%` }}>
              The teacher, on 30 cm images: 82%
            </span>
          </>
        )}
      </div>
    </div>
  )
}
