import { Field } from "@/components/figures/field"
import { Key } from "@/components/figures/controls"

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

/** 3,292 programs through torch.compile, checked on a GPU and by ttsem. */
export function Compiled() {
  return (
    <div>
      <Field
        rows={37}
        label="3,292 programs. 856 return a wrong result on the GPU, and ttsem flags all of them. It also flags 90 of the 2,436 that are right."
        segments={[
          { n: 856, className: "fill-ink" },
          { n: 90, className: "fill-[#7fc2a4]" },
          { n: 2346, className: "fill-out" },
        ]}
      />
      <Key
        className="mt-3"
        items={[
          ["bg-ink", "856 wrong on the GPU, all flagged"],
          ["bg-[#7fc2a4]", "90 right, but flagged"],
          ["bg-out", "2,346 right, and not flagged"],
        ]}
      />
    </div>
  )
}

/** The 42 cases, by what Z3 alone settles in five seconds. */
export function Solver() {
  const cells = (n: number, tone: string) => Array.from({ length: n }, (_, i) => <span key={`${tone}${i}`} className={`aspect-square ${tone}`} />)
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[3px]" role="img" aria-label="42 cases. In 5 seconds Z3 alone finds a counterexample for 14, proves 6 equal, and runs out of time on 22.">
        {cells(14, "bg-out")}
        {cells(6, "bg-[#7fc2a4]")}
        {cells(22, "bg-line")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "14 with a counterexample"],
          ["bg-[#7fc2a4]", "6 proved equal"],
          ["bg-line", "22 out of time"],
        ]}
      />
    </div>
  )
}
