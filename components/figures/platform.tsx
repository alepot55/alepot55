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
      <dl className="mt-2 grid flex-1 auto-rows-fr gap-[3px]">
        {parts.map(([name, what]) => (
          <div key={name} className={`flex flex-col justify-center px-4 py-3 text-paper ${className}`}>
            <dt className="font-semibold">{name}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** The agent platform: the three parts each agent brings, beside the five that are already there. */
export function Platform() {
  return (
    <div className="narrow grid grid-cols-2 gap-x-[3px] text-note">
      <Parts title="Each agent brings" parts={OWN} className="bg-out" />
      <Parts title="The platform has" parts={SHARED} className="bg-ink" />
    </div>
  )
}
