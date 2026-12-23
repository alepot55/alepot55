import type { ReactNode } from "react"
import Link from "next/link"
import type { Item } from "@/lib/entries"
import { glue } from "@/lib/site"
import type { ItemLink } from "@/lib/types"

export function Links({ links, first, note, className = "" }: { links?: ItemLink[]; first?: ReactNode; note?: string; className?: string }) {
  if (!first && !links?.length && !note) return null
  return (
    <ul role="list" className={`flex flex-wrap gap-x-4 text-note sm:gap-x-5 ${className}`}>
      {first && <li>{first}</li>}
      {links?.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-block py-3 lg:py-2.5">
            {l.label}
          </a>
        </li>
      ))}
      {note && <li className="py-3 lg:py-2.5 text-mute">{note}</li>}
    </ul>
  )
}

export function ReadMore({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} className="link inline-block py-3 lg:py-2.5 font-semibold">
      Read more<span className="sr-only"> about {title}</span>
    </Link>
  )
}

/**
 * One work, always in the same order: its name, its figure, what the figure shows. A lead work has its name in the
 * type of the list, the words at the left and the figure at the right, up to the `edge` of the screen if it is a picture. The
 * others stand side by side, each as wide as its `span`, with their figures and their words level, and on a phone with
 * one line of words each. A `small` one has one line everywhere. Where the figure has nothing to touch, it `opens` the page too.
 */
export function Work({ work, lead, small, edge, opens, span = "", children }: { work: Item; lead?: boolean; small?: boolean; edge?: boolean; opens?: boolean | "phone"; span?: string; children?: ReactNode }) {
  const { id, title, meta, brief, summary, href, links, note } = work
  return (
    <article
      id={id}
      data-work={href}
      aria-labelledby={`${id}-title`}
      className={lead ? "grid-12 border-t border-line pt-5 lg:grid-rows-[auto_1fr]" : `min-w-0 md:row-span-3 md:grid md:grid-rows-subgrid md:gap-y-0 ${span} ${small ? "" : "border-t border-line pt-5"}`}
    >
      <header className={lead ? "lg:col-span-4" : ""}>
        <h3 id={`${id}-title`} data-part="title" className={`w-fit ${lead ? "lead-name" : small ? "text-work md:text-lead" : "text-work"}`}>
          {href ? (
            <Link href={href} className="block hover:text-out">
              {glue(title)}
            </Link>
          ) : (
            glue(title)
          )}
        </h3>
        <p className="narrow mt-1.5 text-note text-mute">{meta}</p>
      </header>
      {children && (
        <div data-part="figure" className={`figure on-home relative mt-5 md:mt-6 min-w-0 ${lead ? "lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:mt-1" : ""} ${edge ? "to-edge" : ""} ${small ? "smaller" : ""}`}>
          {children}
          {/* the title is the same link, for a keyboard and a screen reader */}
          {opens && href && <Link href={href} prefetch={false} tabIndex={-1} aria-hidden="true" className={`absolute inset-0 ${opens === "phone" ? "md:hidden" : ""}`} />}
        </div>
      )}
      <div className={`mt-5 ${lead ? "lg:col-span-4" : ""}`}>
        {!small && <p className={`max-w-read ${lead ? "" : "max-md:hidden"}`}>{glue(brief)}</p>}
        {!lead && <p className={small ? "" : "md:hidden"}>{glue(summary)}</p>}
        <Links className="mt-1.5" links={links} note={note} first={href && <ReadMore href={href} title={title} />} />
      </div>
    </article>
  )
}
