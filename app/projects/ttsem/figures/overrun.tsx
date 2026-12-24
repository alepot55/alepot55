import { commas } from "@/lib/site"

/** One kernel, with no mask on its store: it writes its numbers in blocks of 256, whatever the length of the vector is. */
export const LINE = "tl.store(out_ptr + offs, x + y)"
const N = 1000
const SIDE = 16
export const BLOCK = SIDE * SIDE
export const BLOCKS = 4
/** the paper between two blocks, in squares */
const BETWEEN = 1

/** The line that writes, as wide as its figure: 31 characters, 0.6 em each. */
export function Store() {
  return <p className="whitespace-pre font-mono text-[length:calc(100cqw/18.7)] leading-none">{LINE}</p>
}

/** A square for each number the kernel writes, `across` blocks to a row. The first `n` are in the vector, the others past its end. */
export function Blocks({ n, across, className }: { n: number; across: number; className: string }) {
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
      <path d={squares(0, n)} className="stroke-[var(--line-area)]" {...dashes} />
      <path d={squares(n, BLOCKS * BLOCK)} className="stroke-[var(--ink-area)]" {...dashes} />
    </svg>
  )
}

/** What ttsem finds in that kernel: the line, the numbers it writes past the end of the vector, and what the tool says. */
export function Overrun() {
  const past = BLOCKS * BLOCK - N
  return (
    <figure>
      <Store />
      <p className="narrow mb-2 mt-5 flex flex-wrap items-baseline gap-x-5 text-note sm:mt-7">
        <span>
          <span className="font-semibold">{commas(N)} numbers</span> <span className="text-mute">written in blocks of {BLOCK}</span>
        </span>
        <span>
          <span className="mr-2 inline-block size-3 bg-ink" aria-hidden="true" />
          <span className="font-semibold">{past}</span> past the end
        </span>
      </p>
      <div role="img" aria-label={`${BLOCKS} blocks of ${BLOCK} squares, one for each number. The last ${past} fall past the end of the vector.`}>
        <Blocks n={N} across={2} className="overrun-narrow" />
        <Blocks n={N} across={BLOCKS} className="overrun-wide" />
      </div>
      <figcaption className="mt-3 font-mono text-data leading-relaxed text-mute">
        suite_no_mask.py:15 <span className="text-ink">writes {past} element(s) past the end of the tensor passed as out_ptr.</span>
      </figcaption>
    </figure>
  )
}
