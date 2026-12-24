import { Key } from "@/components/figures/controls"
import { Field } from "@/components/figures/field"

/** The barriers of 75 kernels, from the pull request. */
export function Barriers() {
  return (
    <div>
      <Field
        rows={28}
        label="2,016 barriers in the generated code of 75 kernels. The patch removes 60."
        segments={[
          { n: 1956, className: "fill-ink" },
          { n: 60, className: "fill-out" },
        ]}
      />
      <Key
        className="mt-3"
        items={[
          ["bg-ink", "1,956 barriers stay in the code of 75 kernels"],
          ["bg-out", "60 were not needed"],
        ]}
      />
    </div>
  )
}
