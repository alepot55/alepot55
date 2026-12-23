const OWN = [
  ["Task", "what the agent is for"],
  ["Tools", "the ones it may touch"],
  ["Checks", "how we know it did the job"],
]
const SHARED = [
  ["Tool surface", "how an agent calls a tool"],
  ["Guardrails", "what it may not do"],
  ["Evaluation harness", "whether it works, before and after a change"],
  ["Deployment path", "from a description to production"],
  ["Observability", "which step failed"],
]

function Parts({ title, parts, className }: { title: string; parts: string[][]; className: string }) {
  return (
    <div className="flex flex-col">
      <p>{title}</p>
      <dl className="mt-2 grid flex-1 gap-[3px] sm:auto-rows-fr">
        {parts.map(([name, what]) => (
          <div key={name} className={`flex min-h-11 items-center justify-between gap-x-4 px-3 py-1.5 text-paper sm:flex-col sm:items-start sm:justify-center sm:px-4 sm:py-3 ${className}`}>
            <dt className="shrink-0 font-semibold">{name}</dt>
            <dd className="max-sm:text-right max-sm:text-data max-sm:leading-tight">{what}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** The agent platform: the three parts each agent brings, beside the five that are already there. */
export function Platform() {
  return (
    <div className="narrow grid gap-x-[3px] gap-y-4 text-note sm:grid-cols-2">
      <Parts title="Each agent brings" parts={OWN} className="bg-out" />
      <Parts title="The platform has" parts={SHARED} className="bg-ink" />
    </div>
  )
}
