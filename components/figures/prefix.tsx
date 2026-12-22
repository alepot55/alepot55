/**
 * The KV cache of 256 branches, to scale. Each branch is a row: 2,048 shared tokens, then 64 of
 * its own. Black is what has to exist once the prefix is shared; the rest is copies.
 */
const PREFIX = 2048
const SUFFIX = 64
const BRANCHES = 256

const MS = [
  { label: "A copy per branch", ms: 4.7, className: "bg-ink" },
  { label: "One shared copy", ms: 1.9, className: "bg-out" },
]

export function Prefix() {
  return (
    <div>
      <svg
        viewBox={`0 0 ${PREFIX + SUFFIX} ${BRANCHES * 5}`}
        preserveAspectRatio="none"
        className="block aspect-[336/195] h-auto w-full"
        role="img"
        aria-label="The KV cache of 256 branches drawn to scale. Sharing a 2,048 token prefix leaves one row and a thin column: 18,432 tokens of 540,672."
      >
        <rect width={PREFIX} height={BRANCHES * 5} className="fill-out" />
        <rect width={PREFIX} height={5} className="fill-ink" />
        <rect x={PREFIX} width={SUFFIX} height={BRANCHES * 5} className="fill-ink" />
      </svg>
      <p className="narrow mt-2 flex justify-between gap-4 text-data text-mute">
        <span>2,048 tokens every branch shares</span>
        <span>64 of its own</span>
      </p>
      <ul role="list" className="narrow mt-3 space-y-1 text-data" aria-label="Attention over 256 branches, milliseconds">
        {MS.map((m) => (
          <li key={m.label} className="grid grid-cols-[8.75rem_1fr] items-center gap-3">
            <span>{m.label}</span>
            <span className="flex items-center gap-2">
              <span className={`h-3 ${m.className}`} style={{ width: `calc((100% - 3.5rem) * ${m.ms / 4.7})` }} aria-hidden="true" />
              {m.ms.toFixed(1)} ms
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
