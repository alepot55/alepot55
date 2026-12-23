/** Forward pass on one RTX 4070, milliseconds: the table of the flash-sae README. */
const RUNS = [
  { name: "PyTorch", encoder: 22.9, decoder: 18.0, tone: "bg-ink" },
  { name: "Flash-SAE", encoder: 21.7, decoder: 1.3, tone: "bg-out" },
]
const WIDEST = 40.9

/** The two halves of the forward pass, before and after, on one scale of time. */
export function Forward() {
  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-6">
        {RUNS.map((r) => {
          const total = r.encoder + r.decoder
          return (
            <li key={r.name}>
              <p className="flex justify-between gap-4">
                <span className="font-semibold">{r.name}</span>
                <span className="font-semibold">{total.toFixed(1)} ms</span>
              </p>
              <div className="grow-x mt-2 flex h-14 gap-[3px] sm:h-20" style={{ width: `${(total / WIDEST) * 100}%` }} aria-hidden="true">
                <span className="bg-line" style={{ flex: r.encoder }} />
                <span className={r.tone} style={{ flex: r.decoder }} />
              </div>
              <p className="mt-1.5 flex gap-x-6 text-mute">
                <span>Encoder {r.encoder.toFixed(1)} ms</span>
                <span className={r.tone === "bg-out" ? "text-out" : "text-ink"}>Decoder {r.decoder.toFixed(1)} ms</span>
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
