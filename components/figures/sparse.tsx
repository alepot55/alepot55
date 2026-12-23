/**
 * 65,536 features with the 64 one token activates. The count is exact; which cells are lit comes
 * from a fixed sequence, since it differs for every token.
 */
const W = 336
const H = 195
const K = 64

function lit(): string {
  // R2 low-discrepancy sequence, so the 64 cells spread evenly
  let d = ""
  for (let i = 1; i <= K; i++) {
    const x = Math.floor(((0.7548776662466927 * i) % 1) * (W - 3))
    const y = Math.floor(((0.5698402909980532 * i) % 1) * (H - 3))
    d += `M${x} ${y}h2.8v2.8h-2.8z`
  }
  return d
}

const MS = [
  { label: "PyTorch, all 65,536", ms: 18, className: "bg-ink" },
  { label: "Triton, the 64 in use", ms: 1.3, className: "bg-out" },
]

export function Sparse() {
  return (
    <div className="lg:max-w-[calc((var(--room,100svh)-3.5rem)*1.723)]">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label="A field standing for 65,536 features, with the 64 that one token activates in green."
      >
        <rect width={W} height={H} className="fill-field" />
        <path d={lit()} className="fill-out" />
      </svg>
      <ul role="list" className="narrow mt-3 space-y-1 text-data" aria-label="Decoder forward pass, milliseconds">
        {MS.map((m) => (
          <li key={m.label} className="grid grid-cols-[8.75rem_1fr] items-center gap-3">
            <span>{m.label}</span>
            <span className="flex items-center gap-2">
              <span className={`h-3 ${m.className}`} style={{ width: `calc((100% - 3.5rem) * ${m.ms / 18})` }} aria-hidden="true" />
              {m.ms.toFixed(1)} ms
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
