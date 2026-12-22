const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

const FOODWISE = [
  { file: "foodwise-pantry.jpg", alt: "Foodwise, the pantry: what is in the kitchen and when it expires" },
  { file: "foodwise-cook.jpg", alt: "Foodwise, recipes that use what is about to expire" },
  { file: "foodwise-plan.jpg", alt: "Foodwise, the meal plan for the week" },
  { file: "foodwise-shop.jpg", alt: "Foodwise, the shopping list" },
]

/* eslint-disable @next/next/no-img-element */
export function Foodwise() {
  return (
    <div className="grid grid-cols-2 items-center gap-3 bg-field p-3 md:aspect-[1400/960] md:grid-cols-4 md:gap-4 md:p-5">
      {FOODWISE.map((s) => (
        <img key={s.file} src={`${base}/media/${s.file}`} alt={s.alt} width={600} height={1298} loading="lazy" className="block h-auto w-full" />
      ))}
    </div>
  )
}

export function ConceptHub() {
  return (
    <div className="overflow-hidden border border-line">
      <img
        src={`${base}/media/concepthub.jpg`}
        alt="The ConceptHub landing page: Where Books Become Ideas"
        width={1400}
        height={5738}
        loading="lazy"
        className="block aspect-[1400/960] w-full object-cover object-top"
      />
    </div>
  )
}

// start pages from the publisher's own table of contents
const CHAPTERS: [string, number][] = [
  ["Signals to algorithms", 31],
  ["Hardware", 27],
  ["Software", 31],
  ["Operating systems", 28],
  ["Office software", 65],
  ["Databases", 22],
  ["Networks", 53],
  ["Security", 26],
  ["Digital law", 26],
  ["Governance", 31],
  ["Commented quizzes", 70],
]

/** The cover, and beside it the closed book: each chapter as thick as its pages. */
export function Book() {
  const total = CHAPTERS.reduce((n, c) => n + c[1], 0)
  return (
    <div className="flex aspect-[5/4] gap-4 sm:gap-6">
      <img
        src={`${base}/media/book-cover.jpg`}
        alt="The cover of the manual, Informatica per i concorsi pubblici, 2026"
        width={760}
        height={1072}
        loading="lazy"
        className="block h-full w-auto min-w-0 border border-line object-contain"
      />
      <ul role="list" className="narrow flex min-w-0 flex-1 flex-col gap-[2px] text-data" aria-label="Chapters, by number of pages">
        {CHAPTERS.map(([name, pages]) => (
          <li
            key={name}
            className={`flex min-h-0 items-center justify-between gap-2 overflow-hidden px-2 leading-none ${
              name === "Commented quizzes" ? "bg-ink text-paper" : "bg-field"
            }`}
            style={{ flex: `${pages / total} 1 0%` }}
          >
            <span className="truncate py-px">{name}</span>
            <span className={name === "Commented quizzes" ? "" : "text-mute"}>{pages}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
