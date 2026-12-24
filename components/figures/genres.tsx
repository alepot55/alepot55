import data from "@/data/figures/genres.json"

export const NAMES = data.labels.map((l) => (l === "hiphop" ? "Hip hop" : l[0].toUpperCase() + l.slice(1)))
export const ROWS = data.rows
const WORST = 20

/** a colour of the palette over the grey of an empty cell, as one opaque colour */
const over = (token: string, a: number) => `color-mix(in srgb, var(${token}) ${(a * 100).toFixed(1)}%, var(--field))`

/** The confusion matrix of the U-Net on 2,000 held-out clips, 200 per genre. Green is right. */
export function Genres({ at, pick }: { at?: number; pick?: (genre: number) => void }) {
  return (
    <div className="max-w-[max(20rem,calc(var(--room,100svh-10rem)-0.5rem))]">
      <p className="sr-only">
        Confusion matrix over ten genres, 200 clips each. Correct: {NAMES.map((l, i) => `${l} ${ROWS[i][i]}`).join(", ")}. The most common mistake is rock heard as country, 30 clips.
      </p>
      <div className="narrow grid grid-cols-[auto_repeat(10,minmax(0,1fr))] gap-[2px] text-data">
        <span />
        {NAMES.map((name) => (
          <span key={name} className="self-end pb-1 text-center text-[0.75rem] sm:text-data [.on-home_&]:text-[0.75rem]" aria-hidden="true">
            {name.replace(" ", "").slice(0, 3)}
          </span>
        ))}
        {ROWS.map((row, r) => {
          const Name = pick ? "button" : "span"
          return (
            <div key={NAMES[r]} className="group relative contents">
              <Name
                {...(pick ? { type: "button" as const, "aria-pressed": r === at, onClick: () => pick(r) } : { "aria-hidden": true })}
                className={`flex items-center pr-2 text-left ${pick ? "hover:text-out active:text-out max-sm:min-h-11" : ""} ${r === at ? "font-semibold text-out" : ""}`}
              >
                <span className="hold" data-label={NAMES[r]}>
                  {NAMES[r]}
                </span>
              </Name>
              {row.map((n, c) => {
                const right = r === c
                // on the strongest cells the paper reads, on the others full black, or white at night
                const strong = right ? n > 190 : n >= 14
                return (
                  <span
                    key={c}
                    onClick={pick && (() => pick(r))}
                    aria-hidden="true"
                    className={`flex items-center justify-center ${pick ? "sm:aspect-square" : "aspect-square"} text-[0.75rem] sm:text-data ${strong ? (right ? "text-paper [--on:var(--on-out)]" : "text-paper") : "text-[CanvasText]"} ${pick ? "cursor-pointer" : ""} ${at === undefined || at === r || right ? "" : "opacity-40"}`}
                    style={{ background: right ? over("--out", 0.25 + (n / 200) * 0.75) : over("--ink-area", n ? 0.12 + (n / 30) * 0.88 : 0) }}
                  >
                    {right || (at === undefined ? n >= WORST : at === r && n > 0) ? n : null}
                  </span>
                )
              })}
            </div>
          )
        })}
      </div>
      {!pick && <p className="narrow mt-3 text-note text-mute">A row is 200 clips of one genre, a column what the network called them. Green is right.</p>}
    </div>
  )
}
