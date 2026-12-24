const YEARS = [2021, 2022, 2023, 2024, 2025, 2026]

/** `from` is the month it started where the page says it, and else the year: a year that is printed whole is drawn whole */
const ROWS = [
  { label: "BCG X", when: "from April 2026", from: 2026 + 3 / 12, to: 2027, tone: "bg-ink" },
  { label: "Teaching", when: "from February 2022", from: 2022 + 1 / 12, to: 2027, tone: "bg-rest" },
  { label: "MSc, Politecnico di Milano", when: "2024 to 2026", from: 2024, to: 2027, tone: "bg-line" },
  { label: "BSc, Sapienza", when: "2021 to 2024", from: 2021, to: 2025, tone: "bg-line" },
]

/** Study and work over six years: what goes on first, and its words beside it. */
export function Years() {
  return (
    <div
      className="years narrow text-note leading-tight"
      role="img"
      aria-label="BCG X since April 2026, teaching since February 2022, MSc at Politecnico di Milano from 2024 to 2026, BSc at Sapienza from 2021 to 2024."
    >
      <div className="years-row pb-1 text-data text-mute sm:text-note" aria-hidden="true">
        <span />
        {YEARS.map((y) => (
          <span key={y}>{y}</span>
        ))}
      </div>
      {ROWS.map((r) => (
        <div key={r.label} className="years-row min-h-11 items-stretch sm:min-h-12" aria-hidden="true">
          <span className="self-center pr-2">
            <span className="font-semibold">{r.label}</span> <span className="block text-mute">{r.when}</span>
          </span>
          {YEARS.map((y) => {
            const [a, b] = [r.from, r.to].map((v) => Math.min(1, Math.max(0, v - y)) * 100)
            return (
              <span key={y} className="relative bg-field">
                {b > a && <span className={`absolute inset-y-0 ${r.tone}`} style={{ left: `${a}%`, width: `${b - a}%` }} />}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}
