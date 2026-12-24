/** The sample on the first page of concepthub-chi.vercel.app, read on 23 December 2026: every name of its map, in its order. */
const BOOK = "Thinking, Fast and Slow"
const MAP: [string, string[]][] = [
  ["System 1: Fast Thinking", ["Intuitive", "Automatic", "Emotional"]],
  ["System 2: Slow Thinking", ["Deliberate", "Effortful", "Logical"]],
  ["Cognitive Biases", ["Anchoring", "Availability Heuristic", "Loss Aversion"]],
  ["Key Concepts", ["Prospect Theory", "Framing Effect", "Regression to the Mean"]],
]

/**
 * What the first page of ConceptHub promises for a book: its ideas, and under each what it is made of. A square on the home page. `large` opens a page:
 * there a wide screen has the book at the left, as tall as what came out of it.
 */
export function Concepts({ large }: { large?: boolean }) {
  return (
    <figure className={`narrow text-data ${large ? "fill-room" : "max-w-[28rem]"}`}>
      <div className={`flex flex-col gap-[3px] ${large ? "aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:flex-1 lg:flex-row" : "aspect-square"}`}>
        <p className={`flex bg-ink px-2.5 font-semibold text-paper ${large ? "h-[13%] items-center text-lead leading-tight lg:h-auto lg:w-[27%] lg:items-end lg:p-5 lg:text-section" : "h-[13%] items-center text-note"}`}>{BOOK}</p>
        <ul role="list" className="flex flex-1 flex-col gap-[3px]">
          {MAP.map(([idea, parts]) => (
            <li key={idea} className="grid flex-1 grid-cols-[1fr_1.1fr] gap-[3px]">
              <span className={`flex items-center text-balance bg-line px-2.5 font-semibold leading-tight ${large ? "text-note lg:px-5 lg:text-work" : ""}`}>{idea}</span>
              <ul role="list" className="flex flex-col gap-[2px]">
                {parts.map((p) => (
                  <li key={p} className={`flex flex-1 items-center whitespace-nowrap bg-field px-2 leading-none ${large ? "sm:text-note lg:px-4 lg:text-lead lg:leading-none" : ""}`}>
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      {/* on the home page of a phone, and at the end of another page, a caption is hidden: this much is always said */}
      {!large && <p className="mt-3 text-note text-mute md:hidden [.peek_&]:block">A sample from its first page, not an answer of the model.</p>}
      <figcaption className="mt-3 text-note text-mute">An example written into its first page, still online: one book, 4 ideas, 12 parts. It is not an answer of the model.</figcaption>
    </figure>
  )
}
