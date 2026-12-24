const YEARS = [2021, 2022, 2023, 2024, 2025, 2026]

/** `from` is the month it started where the page says it, and else the year: a year that is printed whole is drawn whole */
const ROWS = [
  { label: "BCG X", when: "from April 2026", from: 2026 + 3 / 12, to: 2027, tone: "bg-ink" },
  { label: "Teaching", when: "from February 2022", from: 2022 + 1 / 12, to: 2027, tone: "bg-rest" },
  { label: "MSc, Politecnico", city: "di Milano", when: "2024 to 2026", from: 2024, to: 2027, tone: "bg-line" },
  { label: "BSc, Sapienza", when: "2021 to 2024", from: 2021, to: 2025, tone: "bg-line" },
]

/** a moment on the row, whose years have a gap between them: app/styles/figures-tables.css */
const at = (year: number) => `(100% + var(--gap)) * ${(year - YEARS[0]) / YEARS.length}`

/** Study and work over six years: what goes on first. Each bar has its name on it, and the one that is too short has it before. */
export function Years() {
  return (
    <div
      className="years narrow text-note leading-tight"
      role="img"
      aria-label="BCG X since April 2026, teaching since February 2022, MSc at Politecnico di Milano from 2024 to 2026, BSc at Sapienza from 2021 to 2024."
    >
      <div className="years-names text-data text-mute sm:text-note" aria-hidden="true">
        {YEARS.map((y) => (
          <span key={y}>{y}</span>
        ))}
      </div>
      {ROWS.map((r) => {
        const short = r.to - r.from < 1
        return (
          <div key={r.label} className="years-row" aria-hidden="true">
            <span className={`absolute inset-y-0 ${r.tone}`} style={{ left: `calc(${at(r.from)})`, right: `calc(100% + var(--gap) - ${at(r.to)})` }} />
            <span className={`absolute inset-y-0 flex items-center gap-1.5 whitespace-nowrap px-2 sm:px-2.5 ${short ? "bg-field" : ""}`} style={short ? { right: `calc(100% - ${at(r.from)})` } : { left: `calc(${at(r.from)})` }}>
              <span className="font-semibold">
                {r.label}
                {r.city && <span className="max-[399px]:hidden"> {r.city}</span>}
              </span>
              {/* on a phone the bar of the MSc is as long as its name, and the dates are in the words under it */}
              <span className={r.city ? "max-sm:hidden" : ""}>{r.when}</span>
            </span>
          </div>
        )
      })}
    </div>
  )
}
