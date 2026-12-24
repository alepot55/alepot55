import { Field } from "@/components/figures/field"

/** What ran in the two languages whose code is for a tile. The times are the ones of table 2 of the paper. */
const ROWS = [
  { name: "Gluon", time: "2.7x", warps: 1 },
  { name: "Triton", time: "6 to 8x", warps: 4 },
]
const WARP = 32

/** A square for each thread, a block for each warp: the first does the work, and the others do it again. */
export function Warps() {
  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-8 sm:space-y-10">
        {ROWS.map(({ name, time, warps }) => (
          <li key={name}>
            <p className="flex gap-3">
              <span className="font-semibold">{name}</span>
              <span>{time} the time of CUDA</span>
            </p>
            <div className="mt-2 grid grid-cols-4 gap-x-3 gap-y-1.5 sm:gap-x-5">
              {Array.from({ length: warps }, (_, i) => (
                <Field key={i} rows={4} segments={[{ n: WARP, className: i ? "fill-rest" : "fill-ink" }]} label={`A warp of ${WARP} threads that does ${i ? "the same work again" : "the work"}`} />
              ))}
              <span className="col-start-1">The work</span>
              {warps > 1 && <span className="col-span-3">The same work again</span>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-mute">
        One square is a thread, one block a warp. The times are from the paper, on an RTX 4070. The Gluon kernel is not in the public artifact, and some of its pages still say that Gluon cannot
        express it.
      </p>
    </div>
  )
}
