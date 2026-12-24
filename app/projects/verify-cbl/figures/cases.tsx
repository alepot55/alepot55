import { cells } from "@/components/figures/cells"
import { Key } from "@/components/figures/controls"

/** The 42 cases, by how each was settled. */
export function Settled() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[3px]" role="img" aria-label="42 cases: 19 settled by Z3, 23 by sampling.">
        {cells(19, "bg-out")}
        {cells(23, "bg-out-2")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "19 settled by Z3"],
          ["bg-out-2", "23 by sampling, once Z3 was out of time"],
        ]}
      />
    </div>
  )
}

/** The 42 cases, by what Z3 alone settles in five seconds. */
export function Solver() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[3px]" role="img" aria-label="42 cases. In 5 seconds Z3 alone finds a counterexample for 14, proves 6 equal, and runs out of time on 22.">
        {cells(14, "bg-out")}
        {cells(6, "bg-out-2")}
        {cells(22, "bg-line")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "14 with a counterexample"],
          ["bg-out-2", "6 proved equal"],
          ["bg-line", "22 out of time"],
        ]}
      />
    </div>
  )
}
