const NEEDED = 150 // metres: 2.25 hectares
const MEDIAN = Math.sqrt(402)
const PITCH = { w: 105, h: 68 }

const share = (metres: number) => `${(100 * metres) / NEEDED}%`

/** The land the smallest plant needs, how many of the ranked parcels have it, and what half of the ranked parcels stay under, on one scale. Each square says what it is. */
export function Sizes() {
  return (
    <div className="narrow relative aspect-square max-w-[min(38rem,max(20rem,calc(100svh-9rem)))] bg-field text-note">
      <p className="absolute border border-mute p-2 lg:p-3" style={{ right: share(8), top: share(8), width: share(PITCH.w), height: share(PITCH.h) }}>
        A football pitch, for scale
      </p>
      <p className="absolute left-[5.33%] top-[56%] max-w-[80%] text-lead lg:text-work">
        <span className="font-semibold">2.25 hectares</span>
        <span className="mt-1 block text-note">The smallest plant: a square of 150 metres</span>
        <span className="block text-note">611 ranked parcels have this much usable land</span>
      </p>
      <span className="absolute bottom-0 left-0 bg-out" style={{ width: share(MEDIAN), height: share(MEDIAN) }} aria-hidden="true" />
      <p className="absolute bottom-0 right-3 pb-2 lg:pb-3" style={{ left: share(MEDIAN + 4) }}>
        <span className="font-semibold">402 square metres</span>
        <span className="block">Half of the ranked parcels have less than this</span>
      </p>
    </div>
  )
}
