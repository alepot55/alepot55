import { Field } from "@/components/figures/field"
import { commas } from "@/lib/site"

const SEGMENTS = [
  { n: 12548, className: "fill-out", text: "bit-exact with the GPU", key: "bg-out" },
  { n: 1484, className: "fill-[#7fc2a4]", text: "equal within a written float tolerance", key: "bg-[#7fc2a4]" },
  { n: 173, className: "fill-ink", text: "different", key: "bg-ink" },
  { n: 30, className: "fill-[#a3a3a3]", text: "not modelled or undefined", key: "bg-[#a3a3a3]" },
]
const LABEL =
  "14,235 kernel launches, one cell each. 12,548 are bit-exact with the GPU, 1,484 are within the float tolerance, 173 differ, 30 are not modelled or undefined."

/** Every kernel launch of Triton's test_core.py, one cell each. */
export function Launches() {
  return (
    <div className="flex flex-col gap-4">
      <Field segments={SEGMENTS} rows={73} label={LABEL} className="hidden sm:block" />
      <Field segments={SEGMENTS} rows={107} label={LABEL} className="sm:hidden" />
      <ul role="list" className="narrow grid gap-x-8 gap-y-1 text-note max-sm:order-first sm:grid-cols-2 xl:flex xl:flex-wrap">
        {SEGMENTS.map((s) => (
          <li key={s.text} className="flex gap-2.5">
            <span className={`mt-[0.32rem] size-3 shrink-0 ${s.key}`} aria-hidden="true" />
            <span>
              <span className="font-semibold">{commas(s.n)}</span> {s.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
