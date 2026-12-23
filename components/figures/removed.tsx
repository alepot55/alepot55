import data from "@/data/figures/zones.json"

/** the zones, the one where last week's price is furthest away first. Its error is the one of the model divided by the ratio of the two */
export const ERRORS = data.zones.map((z) => ({ name: z.name, model: z.mae, naive: z.mae / z.rmae })).sort((a, b) => b.naive - a.naive)
export const WIDEST = ERRORS[0].naive

/** The error one hour ahead in each zone, to scale: the whole bar is the price of a week before, black is what the model leaves. */
export function Removed() {
  return (
    <div className="removed narrow text-note">
      {/* what the two numbers are, over the first bar: the model starts with it, and last week's price ends with it */}
      <div className="mb-1.5 flex justify-between gap-4 pl-[var(--gutter)] font-semibold leading-tight" style={{ width: "calc(100% - var(--after))" }} aria-hidden="true">
        <span>Error of the model</span>
        <span className="-mr-[var(--number)] text-right">Error of last week&apos;s price</span>
      </div>
      <ul role="list" className="space-y-[3px]" aria-label="Average error one hour ahead, in euros per megawatt hour">
        {ERRORS.map((z, i) => (
          <li key={z.name} className="grow-x relative flex h-[clamp(2.5rem,3cqw,4rem)] items-stretch" style={{ width: `calc((100% - var(--after)) * ${z.naive / WIDEST})` }}>
            <span className="flex items-center justify-end bg-wall sm:justify-between pl-[var(--gutter)] pr-2.5 text-paper lg:pr-4" style={{ width: `${(z.model / z.naive) * 100}%` }}>
              <span className="font-semibold max-sm:hidden lg:text-lead" aria-hidden="true">{z.name}</span>
              <span className="sr-only">{z.name}, model </span>
              <span className="lg:text-lead">{z.model.toFixed(1)}</span>
            </span>
            <span className="flex flex-1 items-center justify-between bg-out px-2.5 text-paper lg:px-4" aria-hidden="true">
              {/* on a phone the black part is as long as its number */}
              <span className="font-semibold sm:hidden">{z.name}</span>
              {i === 0 && (
                <span>
                  removed<span className="max-[359px]:hidden"> by the model</span>
                </span>
              )}
            </span>
            {/* always as far from its bar */}
            <span className="absolute inset-y-0 left-full flex items-center pl-2.5 lg:pl-5 lg:text-lead">
              <span className="sr-only">, price of a week before </span>
              {z.naive.toFixed(1)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mx-[var(--gutter)] mt-3 max-w-[56rem] text-mute">
        In euro per megawatt hour, one hour ahead, over 60 days held out from training. It is the easiest hour: the auction of the day before has already fixed its price. I computed the error of last week&apos;s price from the model&apos;s error and the ratio of the two.
      </p>
    </div>
  )
}
