import data from "@/data/figures/genres.json"

const NAMES = data.labels.map((l) => (l === "hiphop" ? "Hip hop" : l[0].toUpperCase() + l.slice(1)))
const WORST = 20

/** a colour of the palette over the grey of an empty cell, as one opaque colour */
const FIELD = [237, 237, 237]
const over = (rgb: number[], a: number) => `rgb(${rgb.map((v, i) => Math.round(v * a + FIELD[i] * (1 - a))).join(" ")})`
const OUT = [0, 133, 74]
const INK = [0, 0, 0]

/** The confusion matrix of the U-Net on 2,000 held-out clips, 200 per genre. Green is right. */
export function Genres() {
  return (
    <div
      className="max-w-[max(20rem,calc(100svh-10rem))]"
      role="img"
      aria-label={`Confusion matrix over ten genres, 200 clips each. Correct: ${NAMES.map((l, i) => `${l} ${data.rows[i][i]}`).join(
        ", ",
      )}. The most common mistake is rock heard as country, 30 clips.`}
    >
      <div className="narrow grid grid-cols-[auto_repeat(10,minmax(0,1fr))] gap-[2px] text-data" aria-hidden="true">
        <span />
        {NAMES.map((name) => (
          <span key={name} className="self-end pb-1 text-center text-[0.75rem] sm:text-data">
            {name.replace(" ", "").slice(0, 3)}
          </span>
        ))}
        {data.rows.map((row, r) => (
          <div key={NAMES[r]} className="contents">
            <span className="flex items-center pr-2">{NAMES[r]}</span>
            {row.map((n, c) => {
              const right = r === c
              // white reads on the darkest cells only
              const light = right ? n > 190 : n >= WORST
              return (
                <span
                  key={c}
                  className={`flex aspect-square items-center justify-center text-[0.75rem] sm:text-data ${light ? "text-paper" : ""}`}
                  style={{ background: right ? over(OUT, 0.25 + (n / 200) * 0.75) : over(INK, n ? 0.12 + (n / 30) * 0.88 : 0) }}
                >
                  {right || n >= WORST ? n : null}
                </span>
              )
            })}
          </div>
        ))}
      </div>
      <p className="narrow mt-3 text-data text-mute" aria-hidden="true">
        Each row is 200 clips of one genre, each column the genre the network gave them.
      </p>
    </div>
  )
}
