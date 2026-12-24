import { cells } from "@/components/figures/cells"

const SITES = [
  { n: 4, client: { text: "approved", tone: "bg-ink" }, pvsite: { text: "listed, to be verified", tone: "bg-out" } },
  { n: 13, client: { text: "rejected", tone: "border border-mute" }, pvsite: { text: "not listed", tone: "border border-mute" } },
]

/** The 17 parcels of two sites the client had already judged: its answer over the one of pvsite. */
export function Known() {
  return (
    <div className="narrow text-note" role="img" aria-label="17 parcels of two sites the client had judged: the 4 of the approved site are on the list of pvsite, still to be verified, and the 13 of the rejected one are not.">
      {(["client", "pvsite"] as const).map((who) => (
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
