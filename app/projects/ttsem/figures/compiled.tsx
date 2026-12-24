import { Key } from "@/components/figures/controls"
import { Field } from "@/components/figures/field"

/** 3,292 programs through torch.compile, checked on a GPU and by ttsem. */
export function Compiled() {
  return (
    <div>
      <Field
        rows={37}
        label="3,292 programs. 856 return a wrong result on the GPU, and ttsem flags all of them. It also flags 90 that the GPU got right at the sizes tried."
        segments={[
          { n: 856, className: "fill-ink" },
          { n: 90, className: "fill-out-2" },
          { n: 2346, className: "fill-out" },
        ]}
      />
      <Key
        className="mt-3"
        items={[
          ["bg-ink", "856 wrong on the GPU, all flagged"],
          ["bg-out-2", "90 flagged, right on the GPU at the sizes tried"],
          ["bg-out", "2,346 right, and not flagged"],
        ]}
      />
    </div>
  )
}
