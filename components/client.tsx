import type { ReactNode } from "react"
import Link from "next/link"
import { Links, ReadMore } from "@/components/work"
import type { Item } from "@/lib/entries"
import { glue } from "@/lib/site"

/**
 * A work for a client: its name in the type of the list, on a strip of paper that cuts the figure, and the
 * figure from one edge of the screen to the other. What it is stands below, in two columns. With no figure
 * to show, the name is as wide as the page and takes its place, and the first sentence stands large under it.
 */
export function Client({ work, over, children }: { work: Item; over?: boolean; children?: ReactNode }) {
  const { id, label, title, meta, brief, href, links, note } = work
  // the title without the name, which stands above it: "pvsite: where a solar plant may go"
  const what = title.replace(`${label}: `, "").replace(`, at ${label}`, "").replace(/^./, (c) => c.toUpperCase())
  const [first, ...rest] = children ? [] : brief.split(/(?<=\.) /)
  return (
    <article id={id} data-work={href} aria-labelledby={`${id}-title`} className="client">
      <h3 id={`${id}-title`} className={`client-name ${over ? "client-over" : ""} ${children ? "" : "client-wide"}`}>
        <Link href={href!} data-part="title" className="hover:text-out">
          <span className="strip">
            <span>{glue(label).replace(/ (?=IT$)/, "\u00a0")}</span>
          </span>
        </Link>
      </h3>
      {children && (
        <div data-part="figure" className="figure relative">
          {over && (
            <p className="client-what narrow">
              <span className="strip">
                <span>{glue(what)}</span>
              </span>
            </p>
          )}
          {children}
          <Link href={href!} prefetch={false} tabIndex={-1} aria-hidden="true" className="absolute inset-0" />
        </div>
      )}
      <div className="grid-12 gap-y-3 px-[var(--gutter)] pt-5 lg:pt-7">
        <div className="lg:col-span-4">
          {title !== label && !over && <p className="mb-1 text-balance font-semibold">{glue(what)}</p>}
          <p className="narrow text-note text-mute">{meta}</p>
        </div>
        <div className={`lg:col-start-5 ${children ? "lg:col-span-6" : "lg:col-span-8"}`}>
          {first && <p className="client-says">{glue(first)}</p>}
          <p className={`max-w-[40rem] ${first ? "mt-5 lg:mt-7" : ""}`}>{glue(first ? rest.join(" ") : brief)}</p>
          <Links className="mt-1.5" links={links} note={note} first={<ReadMore href={href!} title={title} />} />
        </div>
      </div>
    </article>
  )
}
