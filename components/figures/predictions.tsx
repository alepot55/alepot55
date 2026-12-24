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

const SITES = [
  { n: 4, client: { text: "approved", tone: "bg-ink" }, ours: { text: "listed", tone: "bg-out" } },
  { n: 13, client: { text: "rejected", tone: "border border-mute" }, ours: { text: "left out", tone: "border border-mute" } },
]

/** The 17 parcels of two sites the client had already judged: its answer over the one of pvsite. */
export function Known() {
  return (
    <div className="narrow text-note" role="img" aria-label="17 parcels of two sites the client had judged: pvsite lists the 4 of the approved site and none of the 13 of the rejected one.">
      {(["client", "ours"] as const).map((who) => (
        <div key={who} className="mt-6 first:mt-0">
          <p className="font-semibold">{who === "client" ? "The client" : "pvsite"}</p>
          <div className="mt-2 grid grid-cols-[4fr_13fr] gap-x-4 lg:gap-x-8">
            {SITES.map((s) => (
              <div key={s.n}>
                <span className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${s.n}, minmax(0, 1fr))` }}>
                  {cells(s.n, s[who].tone)}
                </span>
                <p className="mt-1.5 text-mute">
                  {s.n} {s[who].text}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

const TOOLS: [number, string, string, string][] = [
  [13, "read", "a parcel, a town, the manual", "bg-rest"],
  [14, "change the screen", "the map, the filters, a page", "bg-rest"],
  [8, "write", "a folder, a note, a saved search", "bg-ink"],
]

/** The 35 tools of the assistant, by what each can touch. In ink the ones that write. */
export function Assistant() {
  return (
    <dl className="grid gap-4">
      {TOOLS.map(([n, does, what, tone]) => (
        <div key={does}>
          <dt className="narrow text-note">
            <span className="font-semibold">
              {n} {does}
            </span>{" "}
            <span className="text-mute">{what}</span>
          </dt>
          <dd className="wipe mt-1.5 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
            {cells(n, tone)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The provinces of Italy, by how much of each is listed. */
export function Provinces() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(27,minmax(0,1fr))]" role="img" aria-label="107 provinces. 6 list every ranked parcel, and 101 a selection of about 3,000.">
        {cells(6, "bg-out")}
        {cells(101, "bg-out-2")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "6 provinces with every ranked parcel"],
          ["bg-out-2", "101 with a selection of about 3,000 each"],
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
