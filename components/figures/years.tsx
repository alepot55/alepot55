const YEARS = [2021, 2022, 2023, 2024, 2025, 2026]

const ROWS = [
  { label: "BSc, Sapienza", from: 2021, to: 2024, tone: "bg-ink" },
  { label: "MSc, Politecnico di Milano", from: 2024, to: 2026, tone: "bg-ink" },
  { label: "Teaching and client work", from: 2022, to: 2026, tone: "bg-[#a3a3a3]" },
  { label: "BCG X", from: 2026, to: 2026, tone: "bg-out" },
]

/** Study and work, one cell per calendar year touched. */
export function Years() {
  return (
    <div
      role="img"
      aria-label="BSc at Sapienza from 2021 to 2024, MSc at Politecnico di Milano from 2024 to 2026, teaching and client work since 2022, BCG X since 2026."
    >
      <div className="narrow space-y-3 text-note sm:space-y-[3px]" aria-hidden="true">
        {ROWS.map((r) => (
          <div key={r.label} className="items-center gap-x-4 sm:grid sm:grid-cols-[13rem_1fr]">
            <span>{r.label}</span>
            <span className="mt-1 grid grid-cols-6 gap-[3px] sm:mt-0">
              {YEARS.map((y) => (
                <span key={y} className={`h-6 sm:h-11 ${y >= r.from && y <= r.to ? r.tone : "bg-field"}`} />
              ))}
            </span>
          </div>
        ))}
        <div className="gap-x-4 sm:grid sm:grid-cols-[13rem_1fr]">
          <span className="hidden sm:block" />
          <span className="grid grid-cols-6 gap-[3px] text-data text-mute sm:pt-1">
            {YEARS.map((y) => (
              <span key={y}>{y}</span>
            ))}
          </span>
        </div>
      </div>
    </div>
  )
}
