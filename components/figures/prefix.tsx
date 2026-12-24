import { By } from "@/components/figures/by"
import { commas } from "@/lib/site"

/**
 * The KV cache of 256 branches, to scale. Each branch is a row: 2,048 shared tokens, then 64 of
 * its own. Black is what has to exist once the prefix is shared; green is the copies saved.
 */
const PREFIX = 2048
const SUFFIX = 64
const BRANCHES = 256
const ROW = 5
/** the paper between two bands, so that a stack of copies looks like one */
const BAND = 8

export function Prefix() {
  const height = BRANCHES * ROW
  return (
    <div className="narrow">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-work font-semibold">{commas(BRANCHES * (PREFIX + SUFFIX))} tokens</span>
        <span className="text-note">become {commas(PREFIX + BRANCHES * SUFFIX)} with one shared copy</span>
      </p>
      <svg
        viewBox={`0 0 ${PREFIX + SUFFIX} ${height}`}
        preserveAspectRatio="none"
        className="mt-2 block h-[calc(var(--ms)*18+1.75rem)] lg:h-[calc(var(--ms)*18+3.25rem)] w-full"
        role="img"
        aria-label="The KV cache of 256 branches drawn to scale. Sharing a prompt of 2,048 tokens leaves one row and a thin column: 18,432 tokens of 540,672."
      >
        <rect width={PREFIX} height={height} className="fill-out" />
        <rect x={PREFIX} width={SUFFIX} height={height} className="fill-ink" />
        <path d={Array.from({ length: BRANCHES / BAND - 1 }, (_, i) => `M0 ${(i + 1) * BAND * ROW}H${PREFIX + SUFFIX}`).join("")} className="stroke-paper" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <rect width={PREFIX} height={ROW} className="fill-ink" />
      </svg>
      <p className="mt-2 text-data text-mute">
        A band is {BAND} of the {BRANCHES} continuations: the {commas(PREFIX)} tokens of the prompt, then {SUFFIX} of its own. <By day="Black" night="White" /> is kept, green is saved.
      </p>
    </div>
  )
}
