import { FIRST, LAZY, base } from "@/lib/site"

const FOODWISE = [
  { file: "foodwise-pantry.webp", alt: "Foodwise, the pantry: what is in the kitchen and when it expires" },
  { file: "foodwise-cook.webp", alt: "Foodwise, recipes that use what is about to expire" },
  { file: "foodwise-plan.webp", alt: "Foodwise, the meal plan for the week" },
  { file: "foodwise-shop.webp", alt: "Foodwise, the shopping list" },
]

const screen = (first?: boolean) => (s: (typeof FOODWISE)[number], i: number) => (
  // the captures come with the grey corners of a phone; the radius is the one of the screen
  <img
    key={s.file}
    src={`${base}/media/${s.file}`}
    alt={s.alt}
    width={600}
    height={1298}
    {...(first && !i ? FIRST : LAZY)}
    className="shade block h-auto w-full rounded-[9.6%/4.44%]"
  />
)

export function Foodwise({ first }: { first?: boolean }) {
  return (
    <div className="bleed bg-field">
      <div role="group" aria-label="Four screens of the app" tabIndex={0} className="screens flex gap-4 overflow-x-auto p-5 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:p-6">{FOODWISE.map(screen(first))}</div>
    </div>
  )
}

/** two of the four, large enough to read, for the narrow column of the home page */
export function FoodwiseTwo() {
  return (
    <figure>
      <div className="grid aspect-square grid-cols-2 items-start gap-5 overflow-hidden bg-field px-[8%] pt-[8%]">{FOODWISE.slice(0, 2).map(screen())}</div>
      <figcaption className="narrow mt-3 hidden text-note text-mute [.on-home_&]:block">The pantry, and what to cook with what expires soon.</figcaption>
    </figure>
  )
}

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

/** The cover, and beside it the closed book: each part as thick as its pages. */
export function Book() {
  const total = CHAPTERS.reduce((n, c) => n + c[1], 0)
  return (
    <div className="flex aspect-[5/4] gap-4 lg:h-[var(--room)] lg:gap-6">
      <img
        src={`${base}/media/book-cover.webp`}
        alt="The cover of the manual, Informatica per i concorsi pubblici, 2026"
        width={760}
        height={1072}
        loading="lazy"
        decoding="async"
        className="shade block h-full w-auto min-w-0 border border-line object-contain"
      />
      <ul role="list" className="narrow flex min-w-0 flex-1 flex-col gap-[2px] text-data" aria-label="Parts of the book, by number of pages">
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
  )
}
