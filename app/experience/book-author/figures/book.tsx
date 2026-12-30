import { FIRST, LAZY, base } from "@/lib/site"

// start pages from the publisher's own table of contents
const CHAPTERS: [string, number][] = [
  ["Fundamentals", 31],
  ["Hardware", 27],
  ["Software", 31],
  ["Operating systems", 28],
  ["Office software", 65],
  ["Databases", 22],
  ["Networks", 53],
  ["Security", 26],
  ["Digital law", 26],
  ["Governance", 31],
  ["Quizzes", 70],
]

/** The cover, and beside it the closed book: each part as thick as its pages, the short chapters on one subject together. On its own page it is the `first` thing to see. */
export function Book({ first }: { first?: boolean }) {
  const total = CHAPTERS.reduce((n, c) => n + c[1], 0)
  return (
    <div className="narrow">
      <div className="flex aspect-[5/4] gap-4 lg:h-[calc(var(--room)-2.5rem)] lg:gap-6">
        <img
          data-part="picture"
          src={`${base}/media/book-cover.webp`}
          srcSet={`${base}/media/book-cover-500.webp 500w, ${base}/media/book-cover.webp 760w`}
          sizes={first ? "(min-width: 1024px) 28rem, 52vw" : "(min-width: 1024px) 16rem, 46vw"}
          alt="The cover of the manual, Informatica per i concorsi pubblici, 2026"
          width={760}
          height={1072}
          {...(first ? FIRST : LAZY)}
          className="shade block h-full w-auto min-w-0 border border-line object-contain"
        />
        <ul role="list" className="flex min-w-0 flex-1 flex-col gap-[2px] text-data" aria-label="Parts of the book, by number of pages">
          {CHAPTERS.map(([name, pages]) => (
            <li
              key={name}
              className={`flex min-h-0 items-center justify-between gap-1 overflow-hidden px-1.5 leading-none lg:gap-2 lg:px-2 ${
                name === "Quizzes" ? "bg-ink text-paper" : "bg-field"
              }`}
              style={{ flex: `${pages / total} 1 0%` }}
            >
              <span className="truncate py-px">{name}</span>
              <span className={name === "Quizzes" ? "" : "text-mute"}>{pages}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-note text-mute">A block is a part of the book, as tall as its number of pages.</p>
    </div>
  )
}
