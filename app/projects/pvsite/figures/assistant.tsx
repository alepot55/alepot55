import { cells } from "@/components/figures/cells"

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
