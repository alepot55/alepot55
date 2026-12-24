import { FIRST, LAZY, base } from "@/lib/site"

const FOODWISE = [
  { file: "foodwise-pantry", name: "Pantry", shows: "What is in the kitchen, and when it expires" },
  { file: "foodwise-cook", name: "Cook", shows: "Recipes for what is about to expire" },
  { file: "foodwise-plan", name: "Plan", shows: "The meals of the week" },
  { file: "foodwise-shop", name: "Shop", shows: "What is missing for them" },
]

function Screen({ of: { file, name, shows }, first, sizes }: { of: (typeof FOODWISE)[number]; first?: boolean; sizes: string }) {
  return (
    // the captures come with the grey corners of a phone; the radius is the one of the screen
    <img
      src={`${base}/media/${file}.webp`}
      srcSet={`${base}/media/${file}-360.webp 360w, ${base}/media/${file}.webp 600w`}
      sizes={sizes}
      alt={`Foodwise, ${name}: ${shows.toLowerCase()}`}
      width={600}
      height={1298}
      {...(first ? FIRST : LAZY)}
      className="shade block h-auto w-full rounded-[9.6%/4.44%]"
    />
  )
}

/** The four screens of the app in the order they are used, each with what it shows under it. */
export function Foodwise() {
  return (
    <div className="bleed bg-field">
      <div role="group" aria-label="Four screens of the app" tabIndex={0} className="screens flex gap-4 overflow-x-auto p-5 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:p-6">
        {FOODWISE.map((s, i) => (
          <figure key={s.file}>
            <Screen of={s} first={!i} sizes="(min-width: 768px) 24vw, min(62vw, 16rem)" />
            <figcaption className="narrow mt-3 text-note leading-snug">
              <span className="block font-semibold">{s.name}</span>
              {s.shows}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

/** two of the four, large enough to read, for the narrow column of the home page */
export function FoodwiseTwo() {
  return (
    <figure>
      <div className="grid aspect-square grid-cols-2 items-start gap-5 overflow-hidden bg-field px-[8%] pt-[8%]">
        {FOODWISE.slice(0, 2).map((s) => (
          <Screen key={s.file} of={s} sizes="(min-width: 1024px) 9rem, 34vw" />
        ))}
      </div>
      <figcaption className="narrow mt-3 hidden text-note text-mute [.on-home_&]:block">The pantry, and what to cook with what expires soon.</figcaption>
    </figure>
  )
}
