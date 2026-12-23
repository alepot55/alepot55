const YEARS = [2021, 2022, 2023, 2024, 2025, 2026]

const ROWS = [
  { label: "BSc, Sapienza University of Rome", from: 2021, to: 2024, tone: "bg-line" },
  { label: "MSc, Politecnico di Milano", from: 2024, to: 2026, tone: "bg-line" },
  { label: "Teaching, self-employed", from: 2022, to: 2026, tone: "bg-ink text-paper" },
  { label: "BCG X", from: 2026, to: 2026, tone: "bg-ink text-paper" },
]

/** Study and work, on the calendar years each one touches. What is over is grey, and what goes on is in ink. */
export function Years() {
  return (
    <div
      role="img"
      aria-label="BSc at Sapienza from 2021 to 2024, MSc at Politecnico di Milano from 2024 to 2026, teaching since 2022, BCG X since 2026."
    >
      <div className="narrow space-y-[3px]" aria-hidden="true">
        <div className="grid grid-cols-6 gap-[3px] pb-1 text-data text-mute sm:text-note">
          {YEARS.map((y) => (
            <span key={y}>{y}</span>
          ))}
        </div>
        {ROWS.map((r) => (
          <div key={r.label} className="grid h-10 grid-cols-6 gap-[3px] sm:h-12">
            {YEARS.map((y) => {
              if (y === r.from)
                return (
                  <span
                    key={y}
                    className={`flex items-center whitespace-nowrap px-2 text-data font-semibold sm:px-3 sm:text-body lg:text-lead ${r.tone}`}
                    style={{ gridColumn: `span ${r.to - r.from + 1}` }}
                  >
                    {r.label}
                  </span>
                )
              return y > r.from && y <= r.to ? null : <span key={y} className="bg-field" />
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
