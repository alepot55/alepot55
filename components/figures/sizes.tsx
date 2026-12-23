const NEEDED = 150 // metres: 2.25 hectares
const MEDIAN = Math.sqrt(402)
const PITCH = { w: 105, h: 68 }

/** The land the smallest plant needs, and what half of the ranked parcels stay under, on one scale. */
export function Sizes() {
  return (
    <div className="max-w-[max(20rem,calc(100svh-13rem))]">
      <svg
        viewBox={`0 0 ${NEEDED} ${NEEDED}`}
        className="block h-auto w-full"
        role="img"
        aria-label="To scale: a square of 150 metres, the 2.25 hectares of the smallest plant, a football pitch inside it, and a square of 20 metres, the 402 square metres that half of the ranked parcels do not reach."
      >
        <rect width={NEEDED} height={NEEDED} className="fill-field" />
        <rect x={NEEDED - PITCH.w - 8} y={8} width={PITCH.w} height={PITCH.h} fill="none" className="stroke-mute" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <rect y={NEEDED - MEDIAN} width={MEDIAN} height={MEDIAN} className="fill-out" />
      </svg>
      <ul role="list" className="narrow mt-3 space-y-1 text-note">
        <li className="flex gap-2">
          <span className="mt-[0.32rem] size-3 shrink-0 bg-field" aria-hidden="true" />
          The smallest plant: 2.25 hectares, a square of 150 metres
        </li>
        <li className="flex gap-2">
          <span className="mt-[0.32rem] size-3 shrink-0 bg-out" aria-hidden="true" />
          Half of the ranked parcels have less usable land than this, 402 square metres
        </li>
        <li className="flex gap-2">
          <span className="mt-[0.32rem] size-3 shrink-0 border border-mute" aria-hidden="true" />A football pitch, for scale
        </li>
      </ul>
    </div>
  )
}
