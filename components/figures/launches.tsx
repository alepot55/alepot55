import { Field } from "@/components/figures/field"
import { commas } from "@/lib/site"

const SEGMENTS = [
  { n: 12548, className: "fill-out", text: "identical to the GPU, bit for bit", key: "bg-out" },
  { n: 1484, className: "fill-out-2", text: "equal within the stated float tolerance", key: "bg-out-2" },
  { n: 173, className: "fill-ink", text: "different", key: "bg-ink" },
  { n: 30, className: "fill-rest", text: "not covered by ttsem, or with no defined result", key: "bg-rest" },
]
const LABEL =
  "14,235 kernel launches, one cell each. 12,548 are identical to the GPU, 1,484 are within the float tolerance, 173 differ, 30 are not covered or have no defined result."

/** Every kernel launch of Triton's test_core.py, one cell each. */
export function Launches() {
  return (
    <div className="flex flex-col gap-4">
      {/* larger cells where the column is narrow: on a phone, and on the home page */}
      <Field segments={SEGMENTS} rows={73} gap={0.1} label={LABEL} className="hidden sm:block [.on-home_&]:hidden" />
      <Field segments={SEGMENTS} rows={107} gap={0.1} label={LABEL} className="sm:hidden [.on-home_&]:block" />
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
