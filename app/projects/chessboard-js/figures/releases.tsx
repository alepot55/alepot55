// versions on npm by month, from registry.npmjs.org on 28 December 2026
const COUNT: Record<string, number> = { "2024-07": 5, "2025-02": 8, "2025-07": 8, "2026-02": 1, "2026-12": 1 }
const MONTHS = Array.from({ length: 30 }, (_, i) => {
  const m = 6 + i
  return `${2024 + Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}`
})
const LABEL: Record<string, string> = { "2024-07": "July 2024", "2025-02": "February 2025", "2025-07": "July 2025", "2026-02": "February 2026", "2026-12": "December 2026" }

/** 23 versions, one square each, over the month it came out. */
export function Releases() {
  return (
    <div role="img" aria-label="23 versions on npm: 5 in July 2024, 8 in February 2025, 8 in July 2025, one in February 2026 and one in December 2026.">
      <div className="wipe grid grid-cols-[repeat(30,minmax(0,1fr))] items-end gap-[2px] border-b border-ink pb-[2px]" aria-hidden="true">
        {MONTHS.map((m) => (
          <span key={m} className="space-y-[2px]">
            {Array.from({ length: COUNT[m] ?? 0 }, (_, i) => (
              <span key={i} className="block aspect-square w-full bg-ink" />
            ))}
          </span>
        ))}
      </div>
      <div className="narrow relative mt-2 h-10 text-data text-mute" aria-hidden="true">
        {Object.keys(COUNT).map((m) => (
          // the last month is at the edge, so its name ends there
          <span
            key={m}
            className="absolute top-0 w-16 leading-tight last:text-right"
            style={m === MONTHS[29] ? { right: 0 } : { left: `${(MONTHS.indexOf(m) / 30) * 100}%` }}
          >
            {LABEL[m]}
          </span>
        ))}
      </div>
    </div>
  )
}
