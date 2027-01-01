import data from "@/data/figures/training.json"

const W = 1000
const H = 400
const TOP = 0.75
const { curves } = data
const end = (name: keyof typeof curves) => curves[name].at(-1)!
const seconds = (name: keyof typeof curves) => Math.round(end(name)[0])
const x = (s: number) => (s / end("SAELens")[0]) * W
const y = (error: number) => (1 - error / TOP) * H
const path = (points: number[][]) => points.map(([s, e], i) => `${i ? "L" : "M"}${x(s).toFixed(1)} ${y(e).toFixed(1)}`).join("")

const LINES = [
  ["SAELens", "stroke-mute"],
  ["sparsify", "stroke-mute"],
  ["dictionary_learning", "stroke-ink"],
  ["flash-sae", "stroke-out"],
] as const

/** Where a curve ends: a line down to the axis of time, and the words at its right. */
function End({ of, tone = "", children }: { of: keyof typeof curves; tone?: string; children: string }) {
  const [s, e] = end(of)
  return (
    <span className={`absolute bottom-0 border-l border-current leading-tight ${tone}`} style={{ left: `${x(s) / 10}%`, top: `${(y(e) / H) * 100}%` }}>
      <span className="absolute bottom-1 left-1.5 whitespace-nowrap">
        <b className="block font-semibold">{seconds(of)} s</b>
        {children}
      </span>
    </span>
  )
}

/**
 * The error of a sparse autoencoder while it trains, in four libraries: benchmarks/results/quality-topk.jsonl of flash-sae, 1 January 2027,
 * read by scripts/figures/measured.py. `large` is as tall as the opening of a page.
 */
export function Training({ large }: { large?: boolean }) {
  return (
    <div className={`narrow text-note ${large ? "training-large" : ""}`}>
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-work font-semibold">{seconds("flash-sae")} seconds</span>
        <span>to the error dictionary_learning reaches in {seconds("dictionary_learning")}</span>
      </p>
      <div className="relative mt-2 border-b border-line">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="wipe block h-[var(--tall)] w-full overflow-hidden"
          role="img"
          aria-label={`Error over training time. ${[...LINES].reverse().map(([name]) => `${name} ends at ${end(name)[1].toFixed(3)} after ${seconds(name)} seconds`).join(", ")}.`}
        >
          {LINES.map(([name, tone]) => (
            <path key={name} d={path(curves[name])} fill="none" className={tone} strokeWidth={name === "flash-sae" ? 4 : 2.5} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div aria-hidden="true">
          <End of="flash-sae" tone="text-out">
            Flash-SAE
          </End>
          <End of="dictionary_learning">dictionary_learning</End>
          <span className="absolute right-0 whitespace-nowrap text-right leading-tight text-mute" style={{ bottom: `${104 - (y(end("SAELens")[1]) / H) * 100}%` }}>
            <b className="block font-semibold">{seconds("SAELens")} s</b>
            SAELens
          </span>
        </div>
      </div>
      <p className="mt-2 text-data text-mute">
        Height is the error, width is training time on an A100. The grey curve beside dictionary_learning is sparsify, {seconds("sparsify")} seconds. One run each, on the same 20 million activations.
      </p>
    </div>
  )
}
