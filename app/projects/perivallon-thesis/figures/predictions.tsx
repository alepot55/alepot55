import { Key } from "@/components/figures/controls"
import { Field } from "@/components/figures/field"

/** 124 results written down before the runs, and how they came out. */
export function Predictions() {
  return (
    <div>
      <Field
        rows={4}
        gap={0.12}
        label="124 predictions written before the runs: 87 right, 37 wrong."
        segments={[
          { n: 87, className: "fill-out" },
          { n: 37, className: "fill-ink" },
        ]}
      />
      <Key
        className="mt-3"
        items={[
          ["bg-out", "87 came out as written"],
          ["bg-ink", "37 did not"],
        ]}
      />
    </div>
  )
}
