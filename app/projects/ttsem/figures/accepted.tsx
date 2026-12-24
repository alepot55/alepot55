import { Key } from "@/components/figures/controls"
import { Field } from "@/components/figures/field"

/** The kernels of KernelGYM that ttsem could judge, and the ones that a second look confirmed as faulty: docs/posts/ttsem-0.2.md of ttsem. */
export function Accepted() {
  return (
    <div>
      <Key
        className="mb-3 flex-col"
        items={[
          ["bg-ink", "10 faulty: 2 with a memory fault, and 8 that launch no Triton kernel in the mode the check runs in"],
          ["bg-line", "583 with no fault found"],
        ]}
      />
      <Field
        rows={12}
        label="593 kernels that a GPU check had marked as correct, one square each. 10 of them are faulty."
        segments={[
          { n: 10, className: "fill-ink" },
          { n: 583, className: "fill-line" },
        ]}
      />
    </div>
  )
}
