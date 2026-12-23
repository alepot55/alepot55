/** The sample on the first page of concepthub-chi.vercel.app, read on 23 December 2026: every name of its map, in its order. */
const BOOK = "Thinking, Fast and Slow"
const MAP: [string, string[]][] = [
  ["System 1: Fast Thinking", ["Intuitive", "Automatic", "Emotional"]],
  ["System 2: Slow Thinking", ["Deliberate", "Effortful", "Logical"]],
  ["Cognitive Biases", ["Anchoring", "Availability Heuristic", "Loss Aversion"]],
  ["Key Concepts", ["Prospect Theory", "Framing Effect", "Regression to the Mean"]],
]

/** What ConceptHub made of a book: its ideas, and under each what it is made of. */
export function Concepts() {
  return (
    <figure className="narrow max-w-[28rem] text-data">
      <div className="flex aspect-square flex-col gap-[3px]">
        <p className="flex h-[13%] items-center bg-ink px-2.5 text-note font-semibold text-paper">{BOOK}</p>
        <ul role="list" className="flex flex-1 flex-col gap-[3px]">
          {MAP.map(([idea, parts]) => (
            <li key={idea} className="grid flex-1 grid-cols-[1fr_1.1fr] gap-[3px]">
              <span className="flex items-center text-balance bg-out px-2.5 font-semibold leading-tight text-paper">{idea}</span>
              <ul role="list" className="flex flex-col gap-[2px]">
                {parts.map((p) => (
                  <li key={p} className="flex flex-1 items-center whitespace-nowrap bg-field px-2 leading-none">
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-note text-mute">The sample map on its first page, still online: one book, 4 ideas, 12 parts.</figcaption>
    </figure>
  )
}
