import { Field } from "@/components/figures/field"
import { Key } from "@/components/figures/controls"

const cells = (n: number, tone: string) => Array.from({ length: n }, (_, i) => <span key={`${tone}${i}`} className={`aspect-square ${tone}`} />)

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
        label="3,292 programs. 856 return a wrong result on the GPU, and ttsem flags all of them. It also flags 90 that the GPU got right at the shapes tried."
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
          ["bg-[#7fc2a4]", "90 flagged, right on the GPU at the shapes tried"],
          ["bg-out", "2,346 right, and not flagged"],
        ]}
      />
    </div>
  )
}

/** 17 parcels the client already knew the answer for. */
export function Known() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(9,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(17,minmax(0,1fr))]" role="img" aria-label="17 parcels: 4 were kept and 13 were not proposed, all as the client expected.">
        {cells(4, "bg-out")}
        {cells(13, "bg-ink")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "4 to keep, and kept"],
          ["bg-ink", "13 to leave out, and left out"],
        ]}
      />
    </div>
  )
}

/** The provinces of Italy, by how much of each is listed. */
export function Provinces() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(27,minmax(0,1fr))]" role="img" aria-label="107 provinces. 6 list every ranked parcel, and 101 a selection of about 3,000.">
        {cells(6, "bg-out")}
        {cells(101, "bg-[#7fc2a4]")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "6 provinces with every ranked parcel"],
          ["bg-[#7fc2a4]", "101 with a selection of about 3,000 each"],
        ]}
      />
    </div>
  )
}

/** The 42 cases, by how each was settled. */
export function Settled() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[3px]" role="img" aria-label="42 cases: 19 settled by Z3, 23 by sampling.">
        {cells(19, "bg-out")}
        {cells(23, "bg-[#7fc2a4]")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "19 settled by Z3"],
          ["bg-[#7fc2a4]", "23 by sampling, once Z3 was out of time"],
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
