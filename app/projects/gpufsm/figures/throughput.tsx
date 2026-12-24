/** Gigabits per second on an RTX 4070, median of 9: paper/data/sweep_techniques.csv in the artifact. */
const STATES = [32, 64, 128, 256, 500]
const ALGORITHMS = [
  { name: "Visits active states only", cuda: [170.2, 163.8, 47.63, 31.7, 15.53], triton: [24.42, 25.15] },
  { name: "Visits every state", cuda: [0.5125, 0.1309, 0.02339, 0.00587, 0.00155], triton: [0.07447, 0.02092, 0.00311, 0.00076, 0.0002] },
]
const W = 1000
const H = 560
const TOP = 3
const LOW = -4
const x = (i: number) => (i / (STATES.length - 1)) * W
const y = (v: number) => ((TOP - Math.log10(v)) / (TOP - LOW)) * H
const path = (line: number[]) => line.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("")
const TICKS = [100, 1, 0.01, 0.0001]
const down = (v: number) => `${(y(v) / H) * 100}%`

/** Speed of one automaton as it grows, with two algorithms. The scale is logarithmic, so the same distance is the same ratio. */
export function Throughput() {
  return (
    <div className="narrow">
      <p className="mb-4 text-note">Gigabits per second. Each line is 100 times the one below.</p>
      <div className="relative ml-12">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="wipe block h-[clamp(20rem,52cqw,28rem)] w-full overflow-visible"
          role="img"
          aria-label="Speed against the number of states, on a logarithmic scale. With the algorithm that visits active states only, CUDA goes from 170 gigabits per second at 32 states to 15.5 at 500, and Triton does 24 to 25 at 32 and 64. Visiting every state, CUDA goes from 0.51 to 0.0016 and Triton from 0.074 to 0.0002. At 32 states CUDA is 7 times faster with both."
        >
          {TICKS.map((v) => (
            <path key={v} d={`M0 ${y(v)}H${W}`} className="stroke-line" vectorEffect="non-scaling-stroke" />
          ))}
          {ALGORITHMS.map(({ name, cuda, triton }) => (
            <g key={name} fill="none" strokeWidth={3}>
              <path d={`${path(cuda.slice(0, triton.length))}${triton.map((v, i) => `L${x(i).toFixed(1)} ${y(v).toFixed(1)}`).reverse().join("")}z`} className="fill-field" />
              <path d={path(cuda)} className="stroke-rest" vectorEffect="non-scaling-stroke" />
              <path d={path(triton)} className="stroke-ink" vectorEffect="non-scaling-stroke" />
              <path d={`M0 ${y(cuda[0])}V${y(triton[0])}`} className="stroke-ink" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
        <div className="text-data" aria-hidden="true">
          {TICKS.map((v) => (
            <span key={v} className="absolute -left-12 w-10 -translate-y-1/2 text-right text-mute" style={{ top: down(v) }}>
              {v}
            </span>
          ))}
          {ALGORITHMS.map(({ name, cuda, triton }) => (
            <div key={name}>
              <span className="absolute left-0 -mt-[1.2rem] -translate-y-full text-note font-semibold" style={{ top: down(cuda[0]) }}>
                {name}
              </span>
              <span className="absolute left-2 -translate-y-1/2 text-note font-semibold" style={{ top: down(Math.sqrt(cuda[0] * triton[0])) }}>
                {(cuda[0] / triton[0]).toFixed(1)}x
              </span>
              <span className="absolute left-1/2 -mt-1 -translate-y-full bg-paper px-0.5 text-mute" style={{ top: down(cuda[2]) }}>
                CUDA
              </span>
              {/* under the second point: at its right where the line stops there, at its left where it goes on down */}
              {triton.length < STATES.length ? (
                <span className="absolute left-1/4 mt-1" style={{ top: down(triton[1]) }}>
                  Triton, up to {STATES[triton.length - 1]} states
                </span>
              ) : (
                <span className="absolute right-3/4 mr-1 mt-1 bg-paper px-0.5" style={{ top: down(triton[1]) }}>
                  Triton
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="relative ml-12 mt-2 h-5 text-data text-mute" aria-hidden="true">
        {STATES.map((s, i) => (
          <span key={s} className={`absolute ${i === 0 ? "" : i === STATES.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${(x(i) / W) * 100}%` }}>
            {s}
            {i === 0 && " states"}
          </span>
        ))}
      </div>
    </div>
  )
}
