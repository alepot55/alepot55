/** Times relative to CUDA for the same automaton and the same algorithm, from table 2 of the paper. */
const LANGUAGES = [
  { name: "NVIDIA Warp", unit: "a thread", from: 0.85, to: 0.9 },
  { name: "CUDA", unit: "a thread", from: 1, to: 1 },
  { name: "Gluon", unit: "a tile, 1 group of threads", from: 2.7, to: 2.7 },
  { name: "Triton", unit: "a tile, 4 groups of threads", from: 6, to: 8 },
]

const WIDEST = 8

/** One block is the time CUDA takes, so the others can be counted. The grey end is the range. */
export function Languages() {
  return (
    <figure className="fill-room">
      <p className="narrow mb-4 text-note">Time for the same automaton. One block is the time of CUDA.</p>
      <ul
        role="list"
        className="flex flex-1 flex-col gap-4"
        aria-label="Time relative to CUDA: Warp 0.85 to 0.9, CUDA 1, Gluon 2.7, Triton 6 to 8. Warp and CUDA code is for a thread, Gluon and Triton code for a tile."
      >
        {LANGUAGES.map((l) => {
          const times = `${l.from === l.to ? l.to : `${l.from} to ${l.to}`}x`
          const value = (
            <span className={`relative z-[1] self-center whitespace-nowrap px-1.5 text-note font-semibold sm:px-3.5 lg:text-lead ${l.to === WIDEST ? "bg-rest max-sm:hidden" : ""}`}>{times}</span>
          )
          return (
            <li key={l.name} className="narrow flex flex-1 flex-col">
              <p className="flex gap-3 text-note">
                <span>
                  <span className="font-semibold">{l.name}</span> <span className="text-mute">code for {l.unit}</span>
                </span>
                {/* the longest bar leaves no room after it, and on a phone none in its end */}
                {l.to === WIDEST && <span className="font-semibold sm:hidden">{times}</span>}
              </p>
              <span className="relative mt-1.5 flex min-h-8 flex-1 items-stretch sm:min-h-9 lg:min-h-[3.25rem]">
                <span className="bg-ink" style={{ width: `${(l.from / WIDEST) * 100}%` }} aria-hidden="true" />
                <span className="flex items-center justify-end bg-rest" style={{ width: `${((l.to - l.from) / WIDEST) * 100}%` }}>
                  {l.to === WIDEST && value}
                </span>
                {l.to < WIDEST && value}
                {Array.from({ length: Math.ceil(l.to) - 1 }, (_, i) => (
                  <span key={i} className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-paper" style={{ left: `${((i + 1) / WIDEST) * 100}%` }} aria-hidden="true" />
                ))}
              </span>
            </li>
          )
        })}
      </ul>
      <figcaption className="mt-4 max-w-[46rem] text-note text-mute">
        The same algorithm in each language, on an RTX 4070. The grey end is the range, and a group is 32 threads. From The Two Faces of Abstraction Regret, IEEE HPEC 2026.
      </figcaption>
    </figure>
  )
}
