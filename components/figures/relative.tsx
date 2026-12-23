/** Times relative to CUDA for the same automaton and the same algorithm, from table 2 of the paper. */
const LANGUAGES = [
  { name: "NVIDIA Warp", unit: "a thread", from: 0.85, to: 0.9 },
  { name: "CUDA", unit: "a thread", from: 1, to: 1 },
  { name: "Gluon", unit: "a tile", from: 2.7, to: 2.7 },
  { name: "Triton", unit: "a tile", from: 6, to: 8 },
]

export function Languages() {
  return (
    <figure className="fill-room">
      <ul
        role="list"
        className="flex flex-1 flex-col gap-4"
        aria-label="Time relative to CUDA: Warp 0.85 to 0.9, CUDA 1, Gluon 2.7, Triton 6 to 8. Warp and CUDA code is for a thread, Gluon and Triton code for a tile."
      >
        {LANGUAGES.map((l) => (
          <li key={l.name} className="narrow flex flex-1 flex-col">
            <p className="flex justify-between gap-4 text-note">
              <span>
                <span className="font-semibold">{l.name}</span> <span className="text-mute">code for {l.unit}</span>
              </span>
              <span className="font-semibold">{l.from === l.to ? l.to : `${l.from} to ${l.to}`}x</span>
            </p>
            <span className="mt-1.5 flex min-h-7 flex-1 sm:min-h-9 lg:min-h-[3.25rem]" aria-hidden="true">
              <span className="bg-ink" style={{ width: `${(l.from / 8) * 100}%` }} />
              <span className="bg-rest" style={{ width: `${((l.to - l.from) / 8) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 text-note text-mute">
        Time relative to CUDA for the same automaton and algorithm, on an RTX 4070. A tile is a block of data that a group of threads works through together. The grey end is the
        range. From The Two Faces of Abstraction Regret, IEEE HPEC 2026.
      </figcaption>
    </figure>
  )
}

const BENCHMARKS: [string, number][] = [
  ["Hamming 93", 32.8],
  ["SPM Bible", 19.4],
  ["Protomata", 18.4],
  ["Bro217", 14.9],
  ["Entity Resolution", 11.3],
  ["Brill, 1 MB", 10.8],
  ["Ranges05", 10.2],
  ["ClamAV", 10.1],
  ["YARA", 10.1],
  ["Brill, 10 MB", 9.6],
  ["Fermi", 7.4],
  ["File Carving", 7.0],
  ["APPRNG", 6.2],
]

/** The 13 benchmarks of the course project, each side with its best technique. */
export function Benchmarks() {
  return (
    <ul role="list" className="narrow space-y-[5px] text-note" aria-label="Triton time over CUDA time on 13 benchmarks">
      {BENCHMARKS.map(([name, x]) => (
        <li key={name} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 sm:grid-cols-[10rem_1fr]">
          <span>{name}</span>
          <span className="flex items-center gap-2">
            <span className="h-5 bg-ink" style={{ width: `calc((100% - 3rem) * ${x / 32.8})` }} aria-hidden="true" />
            <span className={x === 10.2 ? "font-semibold" : "text-mute"}>{x}x</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
