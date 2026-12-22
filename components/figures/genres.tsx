import data from "@/data/figures/genres.json"

/** The confusion matrix of the U-Net on 2,000 held-out clips, 200 per genre. Green is right. */
export function Genres() {
  return (
    <div
      className="grid grid-cols-[auto_repeat(10,minmax(0,1fr))] gap-[2px]"
      role="img"
      aria-label={`Confusion matrix over ten genres, 200 clips each. Correct: ${data.labels
        .map((l, i) => `${l} ${data.rows[i][i]}`)
        .join(", ")}.`}
    >
      {data.rows.map((row, r) => (
        <div key={data.labels[r]} className="contents" aria-hidden="true">
          <span className="narrow flex items-center pr-2 text-data first-letter:uppercase">{data.labels[r]}</span>
          {row.map((n, c) => (
            <span
              key={c}
              className="relative flex aspect-square items-center justify-center bg-field"
              title={`${data.labels[r]} heard as ${data.labels[c]}: ${n}`}
            >
              <span
                className={`absolute inset-0 ${r === c ? "bg-out" : "bg-ink"}`}
                style={{ opacity: r === c ? 0.25 + (n / 200) * 0.75 : n ? 0.12 + (n / 30) * 0.88 : 0 }}
              />
              {r === c && (
                // white reads on the full green only
                <span className={`narrow relative hidden text-data sm:inline ${n > 190 ? "text-paper" : "text-ink"}`}>{n}</span>
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
