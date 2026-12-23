import { commas } from "@/lib/site"

/**
 * The KV cache of 256 branches, to scale. Each branch is a row: 2,048 shared tokens, then 64 of
 * its own. Black is what has to exist once the prefix is shared; green is the copies saved.
 */
const PREFIX = 2048
const SUFFIX = 64
const BRANCHES = 256
const ROW = 5

const TOKENS = [
  { label: "A copy each", n: BRANCHES * (PREFIX + SUFFIX), className: "bg-ink" },
  { label: "One shared copy", n: PREFIX + BRANCHES * SUFFIX, className: "bg-ink" },
]

export function Prefix() {
  const height = BRANCHES * ROW
  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${PREFIX + SUFFIX} ${height}`}
          preserveAspectRatio="none"
          className="block aspect-[336/195] h-auto w-full"
          role="img"
          aria-label="The KV cache of 256 branches drawn to scale. Sharing a prompt of 2,048 tokens leaves one row and a thin column: 18,432 tokens of 540,672."
        >
          <rect width={PREFIX} height={height} className="fill-out" />
          <rect width={PREFIX} height={ROW} className="fill-ink" />
          <rect x={PREFIX} width={SUFFIX} height={height} className="fill-ink" />
        </svg>
        <span className="narrow absolute left-3 top-1/2 -translate-y-1/2 bg-out px-1.5 py-1 text-note text-paper" aria-hidden="true">
          255 copies of the prompt, saved
        </span>
      </div>
      <p className="narrow mt-2 flex justify-between gap-4 text-data text-mute">
        <span>256 branches, 2,048 tokens they share</span>
        <span>64 each</span>
      </p>
      <ul role="list" className="narrow mt-3 space-y-1 text-data" aria-label="Tokens in the cache of 256 branches">
        {TOKENS.map((m) => (
          <li key={m.label} className="grid grid-cols-[8.75rem_1fr] items-center gap-3">
            <span>{m.label}</span>
            <span className="flex items-center gap-2">
              <span className={`h-3 ${m.className}`} style={{ width: `calc((100% - 6.5rem) * ${m.n / TOKENS[0].n})` }} aria-hidden="true" />
              {commas(m.n)} tokens
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
