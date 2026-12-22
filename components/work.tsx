import type { ReactNode } from "react"
import Link from "next/link"
import type { ItemLink } from "@/lib/constants"
import { glue } from "@/lib/site"

export function Links({ links, first, className = "" }: { links?: ItemLink[]; first?: ReactNode; className?: string }) {
  if (!first && !links?.length) return null
  return (
    <ul role="list" className={`flex flex-wrap gap-x-6 text-note ${className}`}>
      {first && <li>{first}</li>}
      {links?.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-block py-2.5">
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export interface WorkProps {
  id: string
  title: string
  /** when, and for whom */
  meta: string
  text: string
  href: string | null
  links?: ItemLink[]
  /**
   * wide: the caption runs under the figure in two columns.
   * half: the work shares the row, and its caption starts level with its neighbour's.
   * aside: the figure is tall, and the caption stands beside it.
   */
  layout: "wide" | "half" | "aside"
  children: ReactNode
}

const SHELL = {
  wide: "",
  half: "md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0",
  aside: "md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-end md:gap-x-12",
}
const CAPTION = {
  wide: "mt-6 grid gap-x-12 md:mt-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
  half: "mt-5",
  aside: "mt-6 md:mt-0",
}

/** One work: the figure first, then what it shows. */
export function Work({ id, title, meta, text, href, links, layout, children }: WorkProps) {
  return (
    <article id={id} aria-labelledby={`${id}-title`} className={`min-w-0 ${SHELL[layout]}`}>
      <div className="min-w-0">{children}</div>
      <div className={CAPTION[layout]}>
        <header>
          <h3 id={`${id}-title`} className="text-work">
            {href ? (
              <Link href={href} className="hover:text-out">
                {title}
              </Link>
            ) : (
              title
            )}
          </h3>
          <p className="narrow mt-1.5 text-note text-mute">{meta}</p>
        </header>
        <div className={layout === "wide" ? "mt-3 md:mt-0" : "mt-3"}>
          <p className="max-w-read">{glue(text)}</p>
          <Links
            className="mt-1.5"
            links={links}
            first={
              href && (
                <Link href={href} className="link inline-block py-2.5 font-semibold">
                  Read more<span className="sr-only"> about {title}</span>
                </Link>
              )
            }
          />
        </div>
      </div>
    </article>
  )
}
