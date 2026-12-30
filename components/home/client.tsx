import type { ReactNode } from "react"
import Link from "next/link"
import { Links, ReadMore } from "@/components/home/work"
import { Whole } from "@/components/site/whole"
import { glue } from "@/lib/site"
import type { Work } from "@/lib/types"

/**
 * A work for a client: its name in large type, on a strip of paper that cuts the figure, and the
 * figure from one edge of the screen to the other. What it is stands below, in two columns. With no figure
 * to show, the first sentence takes its place, in large type, beside the name on a wide screen.
 */
export function Client({ work, over, children }: { work: Work; over?: boolean; children?: ReactNode }) {
  const { id, label, title, meta, href, links, note, brief = work.description } = work
  // the title without the name, which stands above it: "pvsite: where a solar plant may go"
  const what = title.replace(`${label}: `, "").replace(`, at ${label}`, "").replace(/^./, (c) => c.toUpperCase())
  const [first, ...rest] = children ? [] : brief.split(/(?<=\.) /)
  const name = (
    <h3 id={`${id}-title`} data-over={over ? "" : undefined} className={`client-name ${over ? "client-over" : ""}`}>
      <Link href={href} data-part="title" className="hover:text-out">
        <span className="strip">
          <span>{glue(label).replace(/ (?=IT$)/, "\u00a0")}</span>
        </span>
      </Link>
    </h3>
  )
  const whose = (
    <>
      {title !== label && !over && <p className="mb-1 text-balance font-semibold">{glue(what)}</p>}
      <p className="narrow text-note text-mute">{meta}</p>
    </>
  )
  const more = <Links className="mt-1.5" links={links} of={title} note={note} first={<ReadMore href={href} title={title} />} />
  if (first)
    return (
      <article id={id} data-work={href} aria-labelledby={`${id}-title`} className="client client-said grid-12 gap-y-5">
        <div className="lg:col-span-4">
          {name}
          <div className="mt-5">{whose}</div>
        </div>
        <div className="lg:col-span-8">
          <p className="client-says">
            <Whole>{glue(first)}</Whole>
          </p>
          <p className="mt-5 max-w-[40rem] lg:mt-6">{glue(rest.join(" "))}</p>
          {more}
        </div>
      </article>
    )
  return (
    <article id={id} data-work={href} aria-labelledby={`${id}-title`} className="client">
      {name}
      <div data-part="figure" className="figure relative">
        {over && (
          <p data-over="last" className="client-what narrow">
            <span className="strip">
              <span>{glue(what)}</span>
            </span>
          </p>
        )}
        {children}
        <Link href={href} prefetch={false} tabIndex={-1} aria-hidden="true" className="absolute inset-0" />
      </div>
      <div className="grid-12 gap-y-3 px-[var(--gutter)] pt-5 lg:pt-6">
        <div className="lg:col-span-4">{whose}</div>
        {/* clear of the squares that come out of the wall, which go down beside these words */}
        <div className={`lg:col-start-5 ${over ? "lg:col-span-5" : "lg:col-span-6"}`}>
          <p className="max-w-[40rem]">{glue(brief)}</p>
          {more}
        </div>
      </div>
    </article>
  )
}
