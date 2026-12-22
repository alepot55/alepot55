/** Times relative to CUDA for the same automaton and the same algorithm. Longer is slower. */
const LANGUAGES = [
  { name: "NVIDIA Warp", unit: "a thread", x: 0.85 },
  { name: "CUDA", unit: "a thread", x: 1 },
  { name: "Triton", unit: "a tile of 32 lanes", x: 7.1 },
]

export function Languages() {
  return (
    <ul
      role="list"
      className="space-y-4"
      aria-label="Time relative to CUDA: Warp 0.85, CUDA 1, Triton 7.1. Warp and CUDA program a thread, Triton programs a tile."
    >
      {LANGUAGES.map((l) => (
        <li key={l.name} className="narrow">
          <p className="flex justify-between gap-4 text-note">
            <span>
              <span className="font-semibold">{l.name}</span> <span className="text-mute">programs {l.unit}</span>
            </span>
            <span className="font-semibold">{l.x}x</span>
          </p>
          <span className="mt-1.5 block h-9 bg-ink" style={{ width: `${(l.x / 7.1) * 100}%` }} aria-hidden="true" />
        </li>
      ))}
    </ul>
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
