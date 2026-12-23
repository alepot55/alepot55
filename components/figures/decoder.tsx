/** Forward pass of the decoder on one RTX 4070, milliseconds: the table of the flash-sae README. */
const DENSE = 18.0
const SPARSE = 1.3
const K = 64
const W = 1000

/** The 64 features one token uses. Their number is exact; which ones they are comes from a fixed sequence, since it differs for every token. */
const LINES = Array.from({ length: K }, (_, i) => `M${(W * (((i + 1) * 0.6180339887498949) % 1)).toFixed(1)} 0V1`).join("")

function Lines({ className }: { className: string }) {
  return (
    <svg viewBox={`0 0 ${W} 1`} preserveAspectRatio="none" className={`block w-full overflow-visible ${className}`} aria-hidden="true">
      <path d={LINES} className="stroke-[var(--out)] [stroke-width:1.5px] lg:[stroke-width:2.5px]" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function Time({ ms, children }: { ms: number; children: string }) {
  return (
    <p className="flex w-fit flex-wrap items-baseline gap-x-3 bg-paper pr-3">
      <span className="text-work font-semibold">{ms.toFixed(1)} ms</span>
      <span className="text-note">{children}</span>
    </p>
  )
}

/**
 * What the decoder of a sparse autoencoder reads for one token. As wide as the 65,536 features and as tall as the time it takes: the
 * dense one goes through all of them, and this one through the 64 in use. `large` is as tall as the opening of a page.
 */
export function Decoder({ large }: { large?: boolean }) {
  return (
    <div className={`narrow ${large ? "decoder-large" : ""}`}>
      <div
        role="img"
        aria-label="A dense decoder in PyTorch goes through all 65,536 features in 18.0 milliseconds. This kernel reads the 64 in use, in 1.3 milliseconds."
      >
        <Time ms={DENSE}>a dense decoder in PyTorch goes through all 65,536</Time>
        <div className="mt-2 bg-wall">
          <Lines className="h-[calc(var(--ms)*18)]" />
        </div>
        <Lines className="mt-3 h-[calc(var(--ms)*1.3)]" />
        <Time ms={SPARSE}>this kernel reads the 64 in use</Time>
      </div>
      <p className="mt-2 text-data text-mute">Height is time, on an RTX 4070. The green lines are the 64 in use, drawn wider than they are. They change with every token.</p>
    </div>
  )
}
