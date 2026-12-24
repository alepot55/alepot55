import { glue } from "@/lib/site"
import { MEAN, ZONES } from "./numbers"

/** the zones, the one where the price of the day before is furthest away first */
const ERRORS = [...ZONES].sort((a, b) => b.day - a.day)
const WIDEST = ERRORS[0].day

/** The error in each zone, to scale: the whole bar is the one of the price of the day before, black is what the model leaves. */
export function Removed() {
  return (
    <div className="removed narrow text-note">
      {/* what the two numbers are, over the first bar: the model starts with it, and the price of the day before ends with it */}
      <div className="mb-1.5 flex justify-between gap-4 pl-[var(--gutter)] font-semibold leading-tight" style={{ width: "calc(100% - var(--after))" }} aria-hidden="true">
        <span>Error of the model</span>
        <span className="-mr-[var(--number)] text-right">Error of the day before&apos;s price</span>
      </div>
      <ul role="list" className="space-y-[3px]" aria-label="Average error over a year, in euros per megawatt hour">
        {ERRORS.map((z, i) => (
          <li key={z.name} className="grow-x relative flex h-[clamp(2.5rem,3cqw,4rem)] items-stretch" style={{ width: `calc((100% - var(--after)) * ${z.day / WIDEST})` }}>
            <span className="flex items-center justify-end bg-wall sm:justify-between pl-[var(--gutter)] pr-2.5 text-paper lg:pr-4" style={{ width: `${(z.model / z.day) * 100}%` }}>
              <span className="font-semibold max-sm:hidden lg:text-lead" aria-hidden="true">{z.name}</span>
              <span className="sr-only">{z.name}, model </span>
              <span className="lg:text-lead">{z.model.toFixed(1)}</span>
            </span>
            <span className="flex flex-1 items-center justify-between whitespace-nowrap bg-out px-1.5 text-paper sm:px-2.5 lg:px-4" aria-hidden="true">
              {/* on a phone the name does not fit beside the number of the model */}
              <span className="font-semibold sm:hidden">{z.name}</span>
              {i === 0 && (
                <span className="max-[359px]:hidden">
                  removed<span className="max-sm:hidden"> by the model</span>
                </span>
              )}
            </span>
            {/* always as far from its bar */}
            <span className="absolute inset-y-0 left-full flex items-center pl-2.5 lg:pl-5 lg:text-lead">
              <span className="sr-only">, price of the day before </span>
              {z.day.toFixed(1)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mx-[var(--gutter)] mt-3 max-w-[56rem] text-mute">
        {glue(`In euros per megawatt hour, on average over a year rebuilt day by day. Over the seven zones the model is off by ${MEAN.model.toFixed(1)}, the price of the day before by ${MEAN.day.toFixed(1)}, the price of a week before by ${MEAN.week.toFixed(1)}.`)}
      </p>
    </div>
  )
}
