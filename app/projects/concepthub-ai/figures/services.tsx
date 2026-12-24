const FEATURES = [
  { name: "Summary of a text", from: "Gemini" },
  { name: "Map of concepts and how they connect", from: "Gemini" },
  { name: "Quotes with notes, to share", from: "PostgreSQL" },
  { name: "Library with search", from: "PostgreSQL" },
]
const SERVICES = [
  { name: "Site", where: "Vercel" },
  { name: "Database", where: "Vercel" },
  { name: "Python service, in Docker", where: "Google Cloud" },
]

/** ConceptHub: what each of its features came from. */
export function Features() {
  return (
    <ul role="list" className="narrow grid grid-cols-2 gap-[3px] text-note">
      {FEATURES.map((f) => (
        <li key={f.name} className={`flex min-h-[6.5rem] flex-col justify-between p-3 sm:p-4 ${f.from === "Gemini" ? "bg-ink text-paper" : "bg-field"}`}>
          <span className="font-semibold">{f.name}</span>
          <span>{f.from}</span>
        </li>
      ))}
    </ul>
  )
}

/** ConceptHub: where each of its services ran. */
export function Services() {
  return (
    <ul role="list" className="narrow grid grid-cols-3 gap-[3px] text-note">
      {SERVICES.map((s) => (
        <li key={s.name} className="flex min-h-[6.5rem] flex-col justify-between border border-ink p-3 sm:p-4">
          <span className="font-semibold">{s.name}</span>
          <span className="text-mute">{s.where}</span>
        </li>
      ))}
    </ul>
  )
}
