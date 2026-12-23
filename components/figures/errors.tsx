import { ERRORS, WIDEST } from "@/components/figures/removed"

/** The mean error one hour ahead, zone by zone: the price of a week before, and the model. The figure of the home page, in a column. */
export function Errors() {
  return (
    <div className="narrow text-note">
      <div className="mb-1.5 grid grid-cols-[6rem_1fr] gap-3 font-semibold leading-tight sm:grid-cols-[8rem_1fr]" aria-hidden="true">
        <span className="col-start-2 flex justify-between gap-4">
          <span>Error of the model</span>
          <span className="text-right">Error of last week&apos;s price</span>
        </span>
      </div>
      <ul role="list" className="space-y-[6px]" aria-label="Average error one hour ahead, in euros per megawatt hour">
        {ERRORS.map((z, i) => (
          <li key={z.name} className="grid grid-cols-[6rem_1fr] items-center gap-3 sm:grid-cols-[8rem_1fr]">
            <span>{z.name}</span>
            <span className="flex items-center gap-2.5">
              <span className="grow-x flex h-8 min-w-0 text-paper" style={{ width: `calc((100% - 2.75rem) * ${z.naive / WIDEST})` }}>
                <span className="flex items-center justify-end overflow-hidden bg-ink pr-2" style={{ width: `${(z.model / z.naive) * 100}%` }}>
                  <span className="sr-only">model </span>
                  {z.model.toFixed(1)}
                </span>
                <span className="flex flex-1 items-center min-w-0 overflow-hidden whitespace-nowrap bg-out pl-2.5 text-paper" aria-hidden="true">
                  {i === 0 && (
                    <span>
                      removed<span className="max-[399px]:hidden"> by the model</span>
                    </span>
                  )}
                </span>
              </span>
              <span>
                <span className="sr-only">price of a week before </span>
                {z.naive.toFixed(1)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-mute">In euros per megawatt hour, one hour ahead. I computed the error of last week&apos;s price from the model&apos;s error and the ratio of the two.</p>
    </div>
  )
}
