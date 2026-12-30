import { Key } from "@/components/figures/controls"
import data from "@/data/figures/gate.json"

const [MULTI, EXCHANGE, SAME] = data.rows

/** [the published gate, agentrial] for each question, out of `of` */
const ROWS = [
  { name: "Worse at requests with two or more kinds of action: found", values: MULTI.blocked, of: 100, unit: "in 100" },
  { name: "Worse at exchanges: found", values: EXCHANGE.blocked, of: 100, unit: "in 100" },
  { name: "Nothing changed: blocked by mistake", values: SAME.blocked, of: 100, unit: "in 100" },
  { name: "Nothing changed: runs used, of 10", values: SAME.runs, of: data.budget, unit: "runs" },
]

/**
 * Two gates on the same 2,000 simulated experiments for each row, on the model not used to choose the settings (Qwen-3-32B):
 * examples/change_gate in the repository of agentrial, `python measure.py qwen`, run again for this figure on 31 December 2026.
 */
export function Gate() {
  return (
    <div className="narrow text-note">
      <Key items={[["bg-ink", "The published gate"], ["bg-out", "agentrial"]]} />
      <ul role="list" className="mt-5 space-y-5">
        {ROWS.map(({ name, values, of, unit }) => (
          <li key={name}>
            <p className="font-semibold">{name}</p>
            {values.map((value, i) => (
              <div key={i} className="mt-1 flex items-center gap-3">
                <span className="sr-only">{i ? "agentrial" : "The published gate"}:</span>
                <span className="h-5 flex-1 bg-field sm:h-6" aria-hidden="true">
                  <span className={`grow-x block h-full ${i ? "bg-out" : "bg-ink"}`} style={{ width: `${(value / of) * 100}%` }} />
                </span>
                <span className="w-[5.5rem] whitespace-nowrap">
                  {value.toFixed(unit === "runs" ? 1 : 0)} <span className="text-mute">{unit}</span>
                </span>
              </div>
            ))}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-mute">Where the agent gets worse, one kind of request passes 10 points less often and the others gain as much, so the total stays flat.</p>
    </div>
  )
}
