import { commas } from "@/lib/site"

/** The kernel of the write-up of ttsem, components/figures/past-end.tsx: vectors of 1,000 numbers, blocks of 256, no mask on the store. */
const N = 1000
const SIDE = 16
const BLOCK = SIDE * SIDE
const BLOCKS = Math.ceil(N / BLOCK)
const PAST = BLOCKS * BLOCK - N
/** two blocks to a row, and the paper between two of them, in squares */
const BETWEEN = 1
const WIDE = 2 * SIDE + BETWEEN

const squares = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, k) => {
    const i = from + k
    const block = Math.floor(i / BLOCK)
    const x = (block % 2) * (SIDE + BETWEEN) + (i % SIDE)
    const y = Math.floor(block / 2) * (SIDE + BETWEEN) + Math.floor((i % BLOCK) / SIDE)
    return `M${x} ${y}h.84v.84h-.84z`
  }).join("")

/** What ttsem finds in one kernel: the line, the numbers it writes past the end of the vector, and what the tool says. */
export function Overrun() {
  return (
    <figure>
      {/* the 31 characters of the line, 0.6 em each, as wide as the figure */}
      <p className="whitespace-pre font-mono text-[length:calc(100cqw/18.7)] leading-none">tl.store(out_ptr + offs, x + y)</p>
      <p className="narrow mb-2 mt-5 text-note sm:mt-7">
        <span className="font-semibold">{commas(N)} numbers</span> <span className="text-mute">written in blocks of {BLOCK}</span>
      </p>
      <svg
        viewBox={`0 0 ${WIDE - 0.16} ${WIDE - 0.16}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${BLOCKS} blocks of ${BLOCK} squares, one for each number. The last ${PAST} fall past the end of the vector.`}
      >
        <path d={squares(0, N)} className="fill-line" />
        <path d={squares(N, BLOCKS * BLOCK)} className="fill-out" />
      </svg>
      <figcaption className="mt-3 font-mono text-data leading-relaxed text-mute">
        suite_no_mask.py:15 <span className="text-out">writes {PAST} element(s) past the end of the tensor passed as out_ptr.</span>
      </figcaption>
    </figure>
  )
}
