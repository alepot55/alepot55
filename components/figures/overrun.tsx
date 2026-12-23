import { commas } from "@/lib/site"

/** The kernel of the write-up of ttsem, components/figures/past-end.tsx: vectors of 1,000 numbers, blocks of 256, no mask on the store. */
const N = 1000
const SIDE = 16
const BLOCK = SIDE * SIDE
const BLOCKS = Math.ceil(N / BLOCK)
const PAST = BLOCKS * BLOCK - N
/** the paper between two blocks, in squares */
const BETWEEN = 1

/** `across` blocks to a row */
function Blocks({ across, className }: { across: number; className: string }) {
  // a dashed line for each row of a block, from the first of its squares to the last: a path for each square would be 19 KB, sent twice
  const squares = (from: number, to: number) => {
    let d = ""
    for (let i = from; i < to; i += SIDE - (i % SIDE)) {
      const block = Math.floor(i / BLOCK)
      const x = (block % across) * (SIDE + BETWEEN) + (i % SIDE)
      const y = Math.floor(block / across) * (SIDE + BETWEEN) + Math.floor((i % BLOCK) / SIDE) + 0.42
      d += `M${x} ${+y.toFixed(2)}h${+(Math.min(SIDE - (i % SIDE), to - i) - 0.16).toFixed(2)}`
    }
    return d
  }
  const dashes = { strokeWidth: 0.84, strokeDasharray: ".84 .16" }
  const size = (blocks: number) => blocks * (SIDE + BETWEEN) - BETWEEN - 0.16
  return (
    <svg viewBox={`0 0 ${size(across)} ${size(BLOCKS / across)}`} className={`h-auto w-full ${className}`} aria-hidden="true">
      <path d={squares(0, N)} className="stroke-[var(--line-area)]" {...dashes} />
      <path d={squares(N, BLOCKS * BLOCK)} className="stroke-[var(--out)]" {...dashes} />
    </svg>
  )
}

/** What ttsem finds in one kernel: the line, the numbers it writes past the end of the vector, and what the tool says. */
export function Overrun() {
  return (
    <figure>
      {/* the 31 characters of the line, 0.6 em each, as wide as the figure */}
      <p className="whitespace-pre font-mono text-[length:calc(100cqw/18.7)] leading-none">tl.store(out_ptr + offs, x + y)</p>
      <p className="narrow mb-2 mt-5 text-note sm:mt-7">
        <span className="font-semibold">{commas(N)} numbers</span> <span className="text-mute">written in blocks of {BLOCK}</span>
      </p>
      <div role="img" aria-label={`${BLOCKS} blocks of ${BLOCK} squares, one for each number. The last ${PAST} fall past the end of the vector.`}>
        <Blocks across={2} className="overrun-narrow" />
        <Blocks across={BLOCKS} className="overrun-wide" />
      </div>
      <figcaption className="mt-3 font-mono text-data leading-relaxed text-mute">
        suite_no_mask.py:15 <span className="text-out">writes {PAST} element(s) past the end of the tensor passed as out_ptr.</span>
      </figcaption>
    </figure>
  )
}
