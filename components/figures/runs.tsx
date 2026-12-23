import run from "@/data/figures/trials.json"
import { Key } from "@/components/figures/controls"
import { CASES } from "@/components/figures/cases"

/** Every trial of the recorded run, in the order they ran. */
export function Runs() {
  return (
    <div>
      <ul role="list" className="narrow space-y-[3px] text-data">
        {run.cases.map((c) => {
          const passed = c.passed.split("1").length - 1
          return (
            <li key={c.name} className="grid grid-cols-[6.5rem_1fr_2.75rem] items-center gap-3">
              <span>{CASES[c.name] ?? c.name}</span>
              <span className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[2px] sm:gap-[3px]" aria-hidden="true">
                {Array.from(c.passed, (p, i) => (
                  <span key={i} className={`h-7 sm:h-9 ${p === "1" ? "bg-out" : "bg-ink"}`} />
                ))}
              </span>
              <span className="text-right">
                {passed}/{c.passed.length}
              </span>
            </li>
          )
        })}
      </ul>
      <Key
        className="mt-3"
        items={[
          ["bg-out", "132 trials passed"],
          ["bg-ink", "8 failed"],
        ]}
      />
    </div>
  )
}
