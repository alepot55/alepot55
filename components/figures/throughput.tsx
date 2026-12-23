/** Gigabits per second on an RTX 4070, median of 9: paper/data/sweep_techniques.csv in the artifact. */
const STATES = [32, 64, 128, 256, 500]
const LINES = [
  { name: "CUDA, active states only", y: [170.2, 163.8, 47.63, 31.7, 15.53], className: "stroke-ink", width: 3 },
  { name: "Triton, active states only", y: [24.42, 25.15], className: "stroke-rest", width: 3 },
  { name: "Warp, every state", y: [0.5707, 0.1458], className: "stroke-ink", width: 1.25, dash: "2 4" },
  { name: "CUDA, every state", y: [0.5125, 0.1309, 0.02339, 0.00587, 0.00155], className: "stroke-ink", width: 1.25 },
  { name: "Triton, every state", y: [0.07447, 0.02092, 0.00311, 0.00076, 0.0002], className: "stroke-rest", width: 1.25 },
]
const W = 1000
const H = 560
const TOP = 3
const LOW = -4
const x = (i: number) => 20 + (i / (STATES.length - 1)) * (W - 40)
const y = (v: number) => ((TOP - Math.log10(v)) / (TOP - LOW)) * H
const TICKS: [number, string][] = [
  [100, "100"],
  [1, "1"],
  [0.01, "0.01"],
  [0.0001, "0.0001"],
]
// where each name stands, in percent of the plot, and never past its end: the longest is 8.2rem
const AT: [number, number][] = [
  [52, 9],
  [28.5, 21.5],
  [28.5, 53],
  [52, 67],
  [3, 71],
]

/** Speed of one automaton as it grows, with two algorithms. The scale is logarithmic. */
export function Throughput() {
  return (
    <div>
      <p className="narrow mb-2 text-note">Gigabits per second, each line on the scale worth 100 times the one below</p>
      <div className="relative ml-14">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="wipe block h-[clamp(18rem,52cqw,28rem)] w-full"
          role="img"
          aria-label="Speed against the number of states, on a logarithmic scale. With the algorithm that visits active states only, CUDA goes from 170 gigabits per second at 32 states to 15.5 at 500, and Triton does 24 to 25 at 32 and 64. Visiting every state, CUDA goes from 0.51 to 0.0016 and Triton from 0.074 to 0.0002."
        >
          {TICKS.map(([v]) => (
            <path key={v} d={`M0 ${y(v)}H${W}`} className="stroke-line" vectorEffect="non-scaling-stroke" />
          ))}
          {LINES.map((l) => (
            <path
              key={l.name}
              d={l.y.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("")}
              fill="none"
              className={l.className}
              strokeWidth={l.width}
              strokeDasharray={l.dash}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <div className="narrow text-data" aria-hidden="true">
          {TICKS.map(([v, text]) => (
            <span key={v} className="absolute -left-14 w-12 -translate-y-1/2 text-right text-mute" style={{ top: `${(y(v) / H) * 100}%` }}>
              {text}
            </span>
          ))}
          {LINES.map((l, i) => (
            <span key={l.name} className={`absolute whitespace-nowrap bg-paper px-1 ${l.className.includes("rest") ? "text-mute" : ""}`} style={{ left: `min(${AT[i][0]}%, 100% - 8.2rem)`, top: `${AT[i][1]}%` }}>
              {l.name}
            </span>
          ))}
        </div>
      </div>
      <div className="narrow relative ml-14 mt-2 h-5 text-data text-mute" aria-hidden="true">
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
