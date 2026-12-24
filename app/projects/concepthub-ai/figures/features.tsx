const FEATURES = [
  { from: "Gemini", what: "a language model", gave: ["Summary of a text", "Map of its concepts, and how they connect"] },
  { from: "PostgreSQL", what: "a database", gave: ["Library with search", "Quotes with notes, to share"] },
]

/** What each part of ConceptHub gave its readers, in the blocks of the map that opens the page. */
export function Features() {
  return (
    <ul role="list" className="narrow space-y-[3px] text-note sm:text-lead">
      {FEATURES.map((f) => (
        <li key={f.from} className="grid min-h-[8.5rem] grid-cols-[1fr_1.7fr] gap-[3px]">
          <span className="flex flex-col justify-center bg-line px-3 leading-tight sm:px-5">
            <span className="font-semibold">{f.from}</span>
            <span className="text-note">{f.what}</span>
          </span>
          <ul role="list" className="flex flex-col gap-[2px]">
            {f.gave.map((g) => (
              <li key={g} className="flex flex-1 items-center bg-field px-3 leading-tight sm:px-5">
                {g}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
