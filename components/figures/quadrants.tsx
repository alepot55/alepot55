/** Table 2 of the paper as areas: what the reader programs across, how low the language goes down. */
const CELLS = [
  { name: "CUDA", from: 1, to: 1 },
  { name: "Gluon", from: 2.7, to: 2.7 },
  { name: "Warp", from: 0.85, to: 0.9 },
  { name: "Triton", from: 6, to: 8 },
]
const side = (v: number) => `${Math.sqrt(v / 8) * 100}%`

function Square({ name, from, to }: (typeof CELLS)[number]) {
  return (
    <div className="flex flex-col justify-end">
      <div className="relative w-[min(40cqw,17rem)]" aria-hidden="true">
        <div className="grow-xy relative bg-rest" style={{ width: side(to), paddingTop: side(to) }}>
          <span className="absolute bottom-0 left-0 bg-ink" style={{ width: `${Math.sqrt(from / to) * 100}%`, height: `${Math.sqrt(from / to) * 100}%` }} />
        </div>
      </div>
      <p className="mt-2 text-note">
        <span className="font-semibold">{name}</span> {from === to ? to : `${from} to ${to}`}x
      </p>
    </div>
  )
}

export function Quadrants() {
  return (
    <div className="narrow grid grid-cols-[auto_1fr_1fr] gap-x-4 gap-y-6 text-note sm:gap-x-8">
      <span />
      <span className="border-b border-ink pb-2">You program a thread</span>
      <span className="border-b border-ink pb-2">You program a tile</span>
      <span className="text-mute">Low level</span>
      <Square {...CELLS[0]} />
      <Square {...CELLS[1]} />
      <span className="text-mute">High level</span>
      <Square {...CELLS[2]} />
      <Square {...CELLS[3]} />
      <p className="col-span-3 text-mute">The area is the time relative to CUDA on an RTX 4070, and the grey edge is the range. The Gluon kernel is not in the public artifact, whose documents still say that Gluon cannot express it. The paper measures it.</p>
    </div>
  )
}
