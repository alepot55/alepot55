import { FOUND } from "./numbers"

/** the ground every square of this figure shows, in metres: one cell of the plain 120 cm classifier */
const GROUND = 38.4
// the four stages of the network halve the grid each time, from 4 pixels to 32: Swin Transformer
const CELLS = [1.2, 2.4, 4.8, 9.6, 19.2, 38.4]
const MATCH = 3
const MODELS = [
  { name: "The teacher, on 30 cm images", from: 0, to: 4 },
  { name: "The student, on 120 cm images", from: 2, to: 6 },
]

/**
 * The same ground as each stage of the two networks cuts it, a column for each size of the cell. The student starts from
 * coarser cells, so only one column holds the last grid of the teacher and one of the student: the layer is added there.
 */
export function Stages() {
  return (
    <div
      className="narrow"
      role="img"
      aria-label="The four grids inside each network, by the width of a cell. The teacher goes from 1.2 to 9.6 metres, the student from 4.8 to 38.4. The last grid of the teacher and the second of the student both have cells of 9.6 metres."
    >
      {MODELS.map((m, row) => (
        <div key={m.name}>
          <div className="grid grid-cols-6 gap-x-2 lg:gap-x-4">
            <p className={`mb-2 text-note font-semibold ${row ? "col-span-4 col-start-3 mt-2" : "col-span-4"}`}>{m.name}</p>
            {CELLS.map((cell, i) => {
              const here = i >= m.from && i < m.to
              return (
                <div key={cell} className={i === 0 ? "col-start-1" : ""}>
                  {here && <Cut cell={cell} on={i === MATCH} />}
                </div>
              )
            })}
          </div>
          {!row && (
            <div className="grid grid-cols-6 gap-x-2 lg:gap-x-4" aria-hidden="true">
              <div className="col-start-4 flex h-14 justify-center">
                <span className="w-1 bg-ink" />
              </div>
              <p className="col-span-2 flex items-center text-note leading-tight">The student copies this map</p>
            </div>
          )}
        </div>
      ))}
      <ol role="list" className="mt-2 grid grid-cols-6 gap-x-2 text-note lg:gap-x-4">
        {CELLS.map((cell, i) => (
          <li key={cell} className={i === MATCH ? "font-semibold" : "text-mute"}>
            {cell} m
          </li>
        ))}
      </ol>
      <p className="mt-3 text-note text-mute">The same 38 metres of ground in every square, cut in the cells of each stage of the network, from the first to the last.</p>
    </div>
  )
}

function Cut({ cell, on }: { cell: number; on: boolean }) {
  const n = Math.round(GROUND / cell)
  const lines = Array.from({ length: n - 1 }, (_, i) => (100 / n) * (i + 1))
  return (
    <svg viewBox="0 0 100 100" className="block h-auto w-full" aria-hidden="true">
      <rect width="100" height="100" className={on ? "fill-ink" : "fill-rest"} />
      <path d={lines.map((v) => `M${v} 0V100M0 ${v}H100`).join("")} className="stroke-paper" strokeWidth={n > 16 ? 0.75 : 1.25} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

const QUESTIONS = [
  { q: "Is there waste in this patch?", what: "patches recognised", fine: 89, coarse: 80 },
  { q: "Where is it?", what: "objects found", fine: 75, coarse: FOUND.coarse.before },
]

/** The same classifier at 30 and at 120 cm: it still says whether there is waste, and no longer where. */
export function Where() {
  return (
    <div className="narrow text-note">
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {QUESTIONS.map((d) => (
          <div key={d.q}>
            <p className="text-lead font-semibold">{d.q}</p>
            <dl className="mt-3 grid gap-3">
              {[
                { name: "30 cm images", v: d.fine, tone: "bg-rest" },
                { name: "120 cm images", v: d.coarse, tone: "bg-ink text-paper" },
              ].map((r) => (
                <div key={r.name}>
                  <dt>{r.name}</dt>
                  <dd className="mt-1.5 h-14 bg-field">
                    <span className={`grow-x flex h-full items-center justify-end pr-3 text-lead font-semibold ${r.tone}`} style={{ width: `${r.v}%` }}>
                      {r.v}%
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-mute">{d.what}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-mute">The same plain classifier at both resolutions. The teacher, another model on 30 cm images, finds {FOUND.teacher} percent of the objects.</p>
    </div>
  )
}
