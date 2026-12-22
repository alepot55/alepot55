const SHARED = ["Tool surface", "Guardrails", "Evaluation harness", "Deployment path", "Observability"]
const OWN = ["Task", "Tools", "Checks"]

function Agent({ label, faint }: { label?: boolean; faint?: string }) {
  return (
    <div className={`flex-1 space-y-[3px] ${faint ?? ""}`}>
      {OWN.map((o) => (
        <div key={o} className="narrow flex h-9 items-center justify-center bg-out text-data text-paper sm:h-11 sm:text-note">
          {label ? o : ""}
        </div>
      ))}
    </div>
  )
}

/** Five parts every agent stands on, three that are its own. Drawn as the pile it is. */
export function Platform() {
  return (
    <div
      role="img"
      aria-label="Five shared layers, tool surface, guardrails, evaluation harness, deployment path and observability, carry every agent. Each agent adds three parts of its own: a task, its tools and its checks."
    >
      <div aria-hidden="true">
        <div className="flex gap-3 sm:gap-5">
          <Agent label />
          <Agent />
          <Agent />
          <Agent />
        </div>
        <div className="mt-3 space-y-[3px] sm:mt-5">
          {SHARED.map((s) => (
            <div key={s} className="narrow flex h-10 items-center bg-ink px-4 text-note text-paper sm:h-12 sm:text-body">
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
