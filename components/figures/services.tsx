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

/** ConceptHub: what each feature came from, and where the three services ran. On the home page the features alone, in a square like the figures beside it. */
export function Services() {
  return (
    <div className="narrow text-note">
      <p>Four features</p>
      <ul role="list" className="mt-2 grid grid-cols-2 gap-[3px]">
        {FEATURES.map((f) => (
          <li key={f.name} className={`flex min-h-[6.5rem] flex-col justify-between p-3 [.on-home_&]:aspect-square sm:p-4 ${f.from === "Gemini" ? "bg-ink text-paper" : "bg-field"}`}>
            <span className="font-semibold">{f.name}</span>
            <span>{f.from}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 [.on-home_&]:hidden">Three services</p>
      <ul role="list" className="mt-2 grid grid-cols-3 gap-[3px] [.on-home_&]:hidden">
        {SERVICES.map((s) => (
          <li key={s.name} className="flex min-h-[5.5rem] flex-col justify-between border border-ink p-3 sm:p-4">
            <span className="font-semibold">{s.name}</span>
            <span className="text-mute">{s.where}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
