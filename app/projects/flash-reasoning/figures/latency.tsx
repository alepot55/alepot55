/** Milliseconds for one attention step: the table of the flash-reasoning README. */
const ROWS = [
  { branches: 1, copy: 0.091, shared: 0.089, ratio: 1.02 },
  { branches: 16, copy: 0.301, shared: 0.184, ratio: 1.64 },
  { branches: 64, copy: 1.102, shared: 0.483, ratio: 2.28 },
  { branches: 128, copy: 2.281, shared: 0.912, ratio: 2.5 },
  { branches: 256, copy: 4.729, shared: 1.859, ratio: 2.54 },
]
const WIDEST = 4.729

export function Latency() {
  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-4">
        {ROWS.map((r) => (
          <li key={r.branches} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-x-3 sm:grid-cols-[6.5rem_1fr_4rem]">
            <span>
              {r.branches}
              <span className="max-sm:sr-only"> {r.branches === 1 ? "branch" : "branches"}</span>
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
      <p className="mt-4 flex flex-wrap gap-x-7 gap-y-1" aria-hidden="true">
        <span className="flex items-center gap-2">
          <span className="size-3 bg-ink" />a copy per branch
        </span>
        <span className="flex items-center gap-2 text-out">
          <span className="size-3 bg-out" />
          one shared copy
        </span>
      </p>
    </div>
  )
}
