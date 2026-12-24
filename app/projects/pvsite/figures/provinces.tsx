import { cells } from "@/components/figures/cells"
import { Key } from "@/components/figures/controls"

/** The provinces of Italy, by how much of each is listed. */
export function Provinces() {
  return (
    <div>
      <div className="wipe grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(27,minmax(0,1fr))]" role="img" aria-label="107 provinces. 6 list every ranked parcel, and 101 a selection, about 2,000 on average.">
        {cells(6, "bg-out")}
        {cells(101, "bg-out-2")}
      </div>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "6 provinces with every ranked parcel"],
          ["bg-out-2", "101 with a selection, about 2,000 on average"],
        ]}
      />
    </div>
  )
}
