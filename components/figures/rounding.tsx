/** One of the two amounts, with the digit the two programs do not agree on: green where it is right, underlined where it is not. */
function Cents({ value, who, right }: { value: string; who: string; right?: boolean }) {
  return (
    <div>
      <dd className="text-[length:min(20cqw,4rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
        {value.slice(0, -1)}
        <span className={right ? "text-out" : "lost"}>{value.slice(-1)}</span>
      </dd>
      <dt className="mt-1.5 text-note text-mute">{who}</dt>
    </div>
  )
}

/**
 * One input that tells the two programs apart, and under it the 42 rounding cases with what settled each: 19 by Z3, 23 by
 * sampling after Z3 ran out of time.
 */
export function Rounding() {
  return (
    <div className="narrow max-w-[36rem] [container-type:inline-size]">
      <p className="text-lead leading-none">63.12 x 0.22 = 13.8864</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 sm:max-w-[26rem]">
        <Cents value="13.89" who="COBOL, rounded: right" right />
        <Cents value="13.88" who="Java, truncated: one cent lost" />
      </dl>
      <div className="mt-5 grid grid-cols-[repeat(14,minmax(0,1fr))] xl:grid-cols-[repeat(21,minmax(0,1fr))] gap-[3px]" role="img" aria-label="42 cases, all classified correctly: 19 by Z3 and 23 by random sampling.">
        {Array.from({ length: 42 }, (_, i) => (
          <span key={i} className={`aspect-square ${i < 19 ? "bg-out" : "bg-out-2"}`} />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-6 text-data">
        <span>19 pairs settled by Z3</span>
        <span className="text-mute">23 by sampling, after Z3 ran out of time</span>
      </p>
    </div>
  )
}
