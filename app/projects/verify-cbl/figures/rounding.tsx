/** One of the two amounts, with the digit the two programs do not agree on: green where it is right, underlined where it is not. */
function Cents({ value, who, right }: { value: string; who: string; right?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="mt-1.5 text-note text-mute">{who}</dt>
      <dd className="text-[length:min(20cqw,4rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
        {value.slice(0, -1)}
        <span className={right ? "text-out" : "lost"}>{value.slice(-1)}</span>
      </dd>
    </div>
  )
}

/** One input that tells the two programs apart, and under it the 42 test cases with what settled each. */
export function Rounding() {
  return (
    <div className="narrow max-w-[36rem] [container-type:inline-size]">
      <p className="text-lead leading-none">63.12 x 0.22 = 13.8864</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 sm:max-w-[26rem]">
        <Cents value="13.89" who="COBOL, rounded: right" right />
        <Cents value="13.88" who="Java, truncated: wrong" />
      </dl>
      <div className="mt-5 grid grid-cols-[repeat(14,minmax(0,1fr))] xl:grid-cols-[repeat(21,minmax(0,1fr))] gap-[3px]" role="img" aria-label="42 test cases, all of them right: 19 settled by the solver Z3 and 23 by random inputs.">
        {Array.from({ length: 42 }, (_, i) => (
          <span key={i} className={`aspect-square ${i < 19 ? "bg-out" : "bg-out-2"}`} />
        ))}
      </div>
      <p className="mt-2 text-data">Right on all 42 test cases, made for this purpose</p>
      <p className="flex flex-wrap justify-between gap-x-6 text-data text-mute">
        <span>19 by Z3, a solver, in 2 seconds each</span>
        <span>23 by random inputs, after it</span>
      </p>
    </div>
  )
}
