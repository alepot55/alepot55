import { Field } from "@/components/figures/field"

/** 800 hours, one square each. */
export function Hours() {
  return (
    <Field
      segments={[{ n: 800, className: "fill-out" }]}
      rows={25}
      gap={0.16}
      className="block lg:max-w-[calc(var(--room,100svh)*1.28)]"
      label="800 squares, one for each of the first 800 hours taught since February 2022"
    />
  )
}

const TEAMS = 193
const teams = (from: number, to: number, height: number) => {
  let d = ""
  for (let i = from; i < to; i++) d += `M${i * 4} ${40 - height}h2.8v${height}h-2.8z`
  return d
}

/** 193 teams in the order they finished. */
export function Teams() {
  return (
    <div className="narrow mt-4 text-data" role="img" aria-label="193 teams in the order they finished, the third marked">
      <svg viewBox={`0 0 ${TEAMS * 4 - 1.2} 40`} preserveAspectRatio="none" className="block h-16 w-full sm:h-24" aria-hidden="true">
        <path d={teams(0, 2, 24) + teams(3, TEAMS, 24)} className="fill-line" />
        <path d={teams(2, 3, 40)} className="fill-out stroke-[var(--out)]" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="mt-1.5 flex justify-between text-mute" aria-hidden="true">
        {/* under its line */}
        <span className="font-semibold text-out" style={{ paddingLeft: `${(2 / TEAMS) * 100}%` }}>
          3rd
        </span>
        <span>{TEAMS}rd</span>
      </p>
    </div>
  )
}
