import type { ReactNode } from "react"

interface Bar {
  name: string
  value: number
  text: string
  tone?: string
}

/** Named values on one scale, for the claims a write-up makes with three or four numbers. */
export function Bars({ label, bars, top, children }: { label: string; bars: Bar[]; top: number; children?: ReactNode }) {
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

export const percent = (name: string, value: number, tone?: string): Bar => ({ name, value, text: `${value} percent`, tone })
