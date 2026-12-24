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
