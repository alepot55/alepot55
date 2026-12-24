import { FOUND } from "./numbers"

/** the same layer trained alone and next to the teacher, and the classifier without it. Percent of the objects found */
const IMAGES = [
  { name: "120 cm images", alone: 23, taught: FOUND.coarse.after, plain: FOUND.coarse.before },
  { name: "60 cm images", alone: 10, taught: FOUND.fine.after, plain: FOUND.fine.before },
]
const MOST = FOUND.fine.after

const tall = (percent: number) => `calc(${percent} * var(--percent))`

/** The line is the plain classifier: the layer alone stops under it, and passes it only with the teacher. Its name stands on it, where the layer alone leaves room. */
export function Alone() {
  return (
    <div className="narrow text-note leading-tight [--percent:clamp(2.4px,0.42cqw,3.8px)]">
      <div className="grid grid-cols-2 gap-x-6 sm:gap-x-10">
        {IMAGES.map((r) => (
          <div
            key={r.name}
            role="img"
            aria-label={`${r.name}. Objects found by the layer without the teacher: ${r.alone} percent. By the plain classifier: ${r.plain}. By the layer with the teacher: ${r.taught}.`}
          >
            <p className="mb-3 font-semibold">{r.name}</p>
            <div className="relative grid grid-cols-2 items-end gap-x-[3px]" style={{ height: tall(MOST) }} aria-hidden="true">
              <Column percent={r.alone} tone="bg-ink" />
              <Column percent={r.taught} tone="bg-out" />
              <span className="absolute inset-x-0 h-px bg-ink" style={{ bottom: tall(r.plain) }} />
              <p className="absolute left-0 w-1/2 pb-1.5 pr-2" style={{ bottom: tall(r.plain) }}>
                <b className="font-semibold">{r.plain}%</b> plain classifier
              </p>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-[3px]" aria-hidden="true">
              <p>without the teacher</p>
              <p>with the teacher</p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-note text-mute">Objects found by the added layer. The line is the classifier without it.</p>
    </div>
  )
}

function Column({ percent, tone }: { percent: number; tone: string }) {
  return (
    <p className={`grow-y px-2 pt-[3px] font-semibold text-paper ${tone}`} style={{ height: tall(percent) }}>
      {percent}%
    </p>
  )
}
