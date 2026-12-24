import { Key } from "@/components/figures/controls"

/** Milliseconds for one attention step: the table of the flash-reasoning README. */
const ROWS = [
  { branches: 1, copy: 0.091, shared: 0.089, ratio: 1.02 },
  { branches: 16, copy: 0.301, shared: 0.184, ratio: 1.64 },
  { branches: 64, copy: 1.102, shared: 0.483, ratio: 2.28 },
  { branches: 128, copy: 2.281, shared: 0.912, ratio: 2.5 },
  { branches: 256, copy: 4.729, shared: 1.859, ratio: 2.54 },
]
const WIDEST = 4.729
const GRID = "grid grid-cols-[3.75rem_1fr_3rem] items-center gap-x-3 sm:grid-cols-[5.5rem_1fr_4rem]"

export function Latency() {
  return (
    <div className="narrow text-note">
      <p className={`${GRID} text-mute`} aria-hidden="true">
        <span>Branches</span>
        <span>Time for one attention step</span>
        <span className="text-right">Faster</span>
      </p>
      <Key
        className="mb-5 mt-1 border-b border-line pb-3"
        items={[
          ["bg-ink", "a copy per branch"],
          ["bg-out", "one shared copy"],
        ]}
      />
      <ul role="list" className="space-y-4">
        {ROWS.map((r) => (
          <li key={r.branches} className={GRID}>
            <span>
              {r.branches}
              <span className="sr-only"> {r.branches === 1 ? "branch" : "branches"}</span>
            </span>
            <span className="space-y-[3px] text-data">
              {(
                [
                  [r.copy, "bg-ink", "a copy per branch"],
                  [r.shared, "bg-out", "one shared copy"],
                ] as const
              ).map(([ms, tone, name]) => (
                <span key={name} className="flex items-center gap-2">
                  <span className={`grow-x h-4 ${tone}`} style={{ width: `calc((100% - 4rem) * ${ms / WIDEST})` }} aria-hidden="true" />
                  {ms.toFixed(3)} ms<span className="sr-only"> with {name}</span>
                </span>
              ))}
            </span>
            <span className="text-right font-semibold">{r.ratio.toFixed(2)}x</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
