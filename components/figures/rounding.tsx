/**
 * 42 rounding cases with the verdict that settled each: 19 by Z3, 23 by sampling after Z3 ran out
 * of time. Above them, one of the inputs that tells the two programs apart.
 */
export function Rounding() {
  return (
    <div>
      <div className="narrow grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1 border-b border-line pb-5">
        <span className="text-data text-mute">Input</span>
        <span className="text-lead sm:text-work">63.12 x 0.22 = 13.8864</span>
        <span className="text-data text-mute">COBOL, rounded</span>
        <span className="text-lead sm:text-work">13.89</span>
        <span className="text-data text-mute">Java, truncated</span>
        <span className="text-lead sm:text-work">13.88</span>
      </div>
      <div
        className="mt-5 grid grid-cols-[repeat(21,minmax(0,1fr))] gap-[3px]"
        role="img"
        aria-label="42 cases, all classified correctly: 19 by Z3 and 23 by random sampling."
      >
        {Array.from({ length: 42 }, (_, i) => (
          <span key={i} className={`aspect-square ${i < 19 ? "bg-out" : "bg-[#a3a3a3]"}`} />
        ))}
      </div>
      <p className="narrow mt-3 flex flex-wrap justify-between gap-x-6 text-data">
        <span className="text-out">19 pairs settled by Z3</span>
        <span className="text-mute">23 by sampling, after Z3 ran out of time</span>
      </p>
    </div>
  )
}
