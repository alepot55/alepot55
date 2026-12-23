import type { ReactNode } from "react"

export interface Bar {
  name: string
  value: number
  text: string
  tone?: string
}

/** Named values on one scale, for the claims a write-up makes with three or four numbers. */
function Bars({ label, bars, top, children }: { label: string; bars: Bar[]; top: number; children?: ReactNode }) {
  return (
    <div className="narrow text-note">
      <ul role="list" className="space-y-3 sm:space-y-4" aria-label={label}>
        {bars.map((b) => (
          <li key={b.name}>
            <p className="flex justify-between gap-4">
              <span>{b.name}</span>
              <span className="font-semibold">{b.text}</span>
            </p>
            <span className="mt-1 block bg-field" aria-hidden="true">
              <span className={`grow-x block h-6 sm:h-8 ${b.tone ?? "bg-ink"}`} style={{ width: `${(b.value / top) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      {children && <p className="mt-3 text-mute">{children}</p>}
    </div>
  )
}

const percent = (name: string, value: number, tone?: string): Bar => ({ name, value, text: `${value} percent`, tone })

/** Test accuracy on the 2,000 held-out clips. */
export function Networks() {
  return (
    <Bars
      label="Test accuracy of four networks"
      top={100}
      bars={[percent("U-Net encoder, with augmentation", 82.3, "bg-out"), percent("U-Net encoder", 81.8), percent("Residual blocks with attention", 79.8), percent("Small VGG", 75.2)]}
    />
  )
}

export function Datasets() {
  return (
    <Bars
      label="Accuracy on three more datasets"
      top={100}
      bars={[percent("Tabla rhythms, 57 clips", 96.5, "bg-out"), percent("Indian classical music", 72.2, "bg-out"), percent("FMA Small, 8 genres, from zero", 41.1)]}
    />
  )
}

/** The head trained alone, beside the classifier and the same head with the teacher. */
export function Alone() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {[
        { image: "60 cm", alone: 10, base: 57, taught: 79 },
        { image: "120 cm", alone: 23, base: 28, taught: 66 },
      ].map((r) => (
        <div key={r.image}>
          <p className="narrow mb-3 text-note font-semibold">{r.image} images</p>
          <Bars
            label={`Objects found at ${r.image}`}
            top={100}
            bars={[percent("The head without the teacher", r.alone), percent("Baseline classifier", r.base), percent("The head with the teacher", r.taught, "bg-out")]}
          />
        </div>
      ))}
    </div>
  )
}
