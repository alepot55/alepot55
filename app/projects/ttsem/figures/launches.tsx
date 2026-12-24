import { Key } from "@/components/figures/controls"
import { Field } from "@/components/figures/field"

const SEGMENTS = [
  { n: 12548, className: "fill-out" },
  { n: 1484, className: "fill-out-2" },
  { n: 173, className: "fill-ink" },
  { n: 30, className: "fill-rest" },
]
const LABEL =
  "14,235 kernel launches, one cell each. 12,548 are identical to the GPU, 1,484 are within the float tolerance, 173 differ, 30 are not covered or have no defined result."

/** Every kernel launch of Triton's test_core.py, one cell each. */
export function Launches() {
  return (
    <div className="flex flex-col gap-4">
      {/* larger cells where the column is narrow */}
      <Field segments={SEGMENTS} rows={90} gap={0.1} label={LABEL} className="hidden sm:block" />
      <Field segments={SEGMENTS} rows={107} gap={0.1} label={LABEL} className="sm:hidden" />
      <div className="narrow grid gap-x-8 gap-y-3 text-note max-sm:order-first sm:grid-cols-2">
        <div>
          <p className="mb-1 font-semibold">14,032 agree with the GPU</p>
          <Key
            className="flex-col"
            items={[
              ["bg-out", "12,548 bit for bit"],
              ["bg-out-2", "1,484 within the stated float tolerance"],
            ]}
          />
        </div>
        <div>
          <p className="mb-1 font-semibold">The other 203</p>
          <Key
            className="flex-col"
            items={[
              ["bg-ink", "173 different"],
              ["bg-rest", "30 not covered by ttsem, or with no defined result"],
            ]}
          />
        </div>
      </div>
      <p className="narrow text-note text-mute">One square is one of the 14,235 launches.</p>
    </div>
  )
}
