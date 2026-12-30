import { isValidElement, type CSSProperties, type ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { FIGURES } from "@/components/home/figures"
import { Links } from "@/components/home/work"
import { Whole } from "@/components/site/whole"
import { MarkdownRenderer } from "@/components/work/markdown"
import { Peek } from "@/components/work/peek"
import { ems, words } from "@/lib/measure"
import { CONTACT } from "@/lib/contact"
import { glue, markdownOf, preview, siteUrl } from "@/lib/site"
import { textOf } from "@/lib/text"
import type { Facts, Work } from "@/lib/types"
import { GROUPS, STUDY, WORKS, workOf } from "@/lib/works"

export function metadataOf({ kind, id, title, summary }: Facts): Metadata {
  const url = `${siteUrl}/${kind}/${id}/`
  const images = [preview]
  return {
    title,
    description: summary,
    alternates: { canonical: url, types: { "text/markdown": markdownOf(`/${kind}/${id}/`) } },
    openGraph: { title, description: summary, type: "article", url, images },
    twitter: { card: "summary_large_image", title, description: summary, images },
  }
}

interface Part {
  heading: string | null
  /** the anchor of the section, from the first words of its heading */
  slug: string
  body: string
  /** `::figure name`, or one or more `::work id`, each on a line of its own */
  figure: ReactNode
}

/** the figures of a page, by the name its write-up calls them with */
type Named = Record<string, ReactNode>

const slug = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .split("-")
    .filter(Boolean)
    .slice(0, 7)
    .join("-")

/** the write-up, cut at its headings, each part with the figures it asks for */
function parts(markdown: string, named: Named): Part[] {
  const unused = new Set(Object.keys(named))
  const cut = markdown
    .split(/^(?=## )/m)
    .filter((p) => p.trim())
    .map((p) => {
      const figures: ReactNode[] = []
      const body = p.replace(/^## .+\n/, "").replace(/^::(\w+) (\S+)\n?/gm, (_, kind: string, name: string) => {
        if (kind !== "work" && !named[name]) throw new Error(`the write-up asks for ::${kind} ${name}, which its page does not have`)
        unused.delete(name)
        figures.push(kind === "work" ? <Peek key={name} work={workOf(name)} /> : named[name])
        return ""
      })
      const figure = figures.length > 1 ? <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">{figures}</div> : figures[0]
      const heading = p.match(/^## (.+)\n/)?.[1] ?? null
      return { heading, slug: slug(heading ?? ""), body: body.trim(), figure }
    })
  if (unused.size) throw new Error(`the write-up never asks for ${[...unused].join(", ")}`)
  return cut
}

/** a table or a block of code needs the width of the figures */
const wide = (body: string) => /^(\||```)/m.test(body)

function Section({ heading, slug, body, figure }: Part) {
  const title = heading && (
    <h2 className="claim">
      <MarkdownRenderer inline content={heading} />
    </h2>
  )
  const text = body && <MarkdownRenderer content={body} />

  if (!figure)
    return (
      <section id={slug || undefined} className="work-section grid-12 gap-y-4 border-t border-line py-9 lg:py-14">
        <div className="lg:col-span-4">{title}</div>
        <div className="min-w-0 lg:col-span-8 lg:col-start-5">{text}</div>
      </section>
    )
  // name, figure, words, as everywhere. On a wide screen the words stay beside a tall figure
  return (
    <section id={slug || undefined} className="work-section grid-12 border-t border-line py-10 lg:grid-rows-[auto_1fr] lg:py-20">
      <div className="lg:col-span-4">{title}</div>
      <div className="mt-6 min-w-0 lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:mt-1">
        <div className="figure">{figure}</div>
        {wide(body) && <div className="mt-8">{text}</div>}
      </div>
      {!wide(body) && <div className="mt-6 min-w-0 max-w-read lg:sticky lg:top-20 lg:col-span-4 lg:mt-5 lg:self-start">{text}</div>}
    </section>
  )
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

/**
 * What the page holds and how long it is: its headings, which are its claims, each a link. A wide screen has them beside
 * the figure. On a phone they are behind one line, which says how long they take, so the first section stays near.
 */
function Contents({ of, length }: { of: Part[]; length: number }) {
  const headed = of.filter((p) => p.heading)
  if (headed.length < 3) return null
  // at 220 words a minute
  const line = `${count(headed.length, "section")}, ${count(Math.max(1, Math.round(length / 220)), "minute")}`
  const list = (
    <ol role="list" className="contents-list narrow text-note leading-[1.32]">
      {headed.map((p) => (
        <li key={p.slug}>
          <a href={`#${p.slug}`} className="block py-3 hover:text-out lg:[@media(pointer:fine)]:py-[0.3125rem]">
            {glue(p.heading!.replace(/`/g, ""))}
          </a>
        </li>
      ))}
    </ol>
  )
  return (
    <nav aria-label="On this page" className="contents min-w-0 border-t border-line max-lg:mt-4 print:hidden">
      <div className="pt-2 max-lg:hidden">{list}</div>
      <details className="lg:hidden">
        <summary className="narrow flex min-h-12 cursor-pointer items-center justify-between gap-4 text-note">
          <span>{line}</span>
          <span className="link">
            <span className="when-closed">Show</span>
            <span className="when-open">Hide</span>
          </span>
        </summary>
        <div className="pb-3">{list}</div>
      </details>
    </nav>
  )
}

/**
 * A work that has words and no figure to show: what it is, in the type of the home page where a figure would be, and beside it
 * the sections of its write-up as notes.
 */
function Said({ work, notes }: { work: Work; notes: Part[] }) {
  return (
    <div className="grid-12 mt-8 gap-y-10 lg:mt-14">
      <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1">
        <p className="client-says page-says">
          <Whole>{glue(work.description)}</Whole>
        </p>
        <Links note={work.note} className="mt-4" />
      </div>
      <div className="space-y-7 lg:col-span-4 lg:col-start-1 lg:row-start-1">
        {notes.map((n) => (
          <section key={n.slug} id={n.slug} className="max-w-read text-note">
            <h2 className="font-semibold">{glue(n.heading ?? "")}</h2>
            <MarkdownRenderer content={n.body} />
          </section>
        ))}
      </div>
    </div>
  )
}

const step = "link inline-block py-3"

/**
 * One work on its own page, on the grid of the home page. The first screen is the work whole: its name as large as the row
 * lets it be, one line that says what it is, the figure as tall as what is left of the screen, and beside it the words and
 * the list of the sections. Then one row for each claim of the write-up. The next work closes the page.
 */
export function WorkPage({ of: { id }, opening, figures = {} }: { of: Facts; opening?: ReactNode; figures?: Named }) {
  const work = workOf(id)
  const at = WORKS.indexOf(work)
  // undefined before the first and after the last
  const [previous, next] = [WORKS[at - 1], WORKS[at + 1]] as (Work | undefined)[]
  const group = GROUPS.find((g) => g.entries.some((e) => e.work === work)) ?? STUDY
  const markdown = textOf(work)
  const sections = parts(markdown, figures)
  // with a figure of its own nothing goes from the other page to this one: components/site/transitions.tsx
  const home = FIGURES[id]
  const same = isValidElement(opening) && isValidElement(home) && opening.type === home.type

  return (
    <article aria-labelledby="title" data-work={work.href} className="work-page pt-1" style={{ "--em": ems(work.title) } as CSSProperties}>
      {/* on paper, where there is no bar: whose it is, and where */}
      <p className="on-paper narrow text-note">
        <span className="font-semibold">Alessandro Potenza</span> <span>{CONTACT[0].href.replace("mailto:", "")}</span> <span>{siteUrl.replace("https://", "") + work.href}</span>
      </p>
      <div className="narrow flex justify-between gap-6 text-note">
        <p className="flex flex-wrap items-baseline gap-x-5">
          <Link href={`/#${id}`} className={step}>
            {group.label}
          </Link>
          <span className="text-mute max-sm:-mt-1 max-sm:pb-2">{work.meta}</span>
        </p>
        <nav aria-label="Previous and next work" className="hidden gap-6 md:flex print:hidden">
          {previous && (
            <Link href={previous.href} rel="prev" className={step}>
              Previous<span className="sr-only">: {previous.title}</span>
            </Link>
          )}
          {next && (
            <Link href={next.href} rel="next" className={step}>
              Next<span className="sr-only">: {next.title}</span>
            </Link>
          )}
        </nav>
      </div>

      <header>
        <h1 id="title" data-part="title" className="work-name w-fit">
          {glue(work.title)}
        </h1>
        {opening && <p className="work-what narrow text-balance text-lead">{glue(work.summary)}</p>}
      </header>

      {opening ? (
        <>
          <div className="opening grid-12">
            <div data-part={same ? "figure" : undefined} className="opening-figure figure min-w-0">
              {opening}
            </div>
            <div className="opening-words pb-4">
              <p className="max-w-read">{glue(work.description)}</p>
              <Links links={work.links} note={work.note} className="mt-1 items-baseline [&_a]:py-3" />
              {work.tools && <p className="narrow mt-1 text-note text-mute">Made with {work.tools.join(", ")}.</p>}
            </div>
            <Contents of={sections} length={words(markdown)} />
          </div>
          <div className={sections.length > 2 ? "lg:mt-20" : "mt-12 lg:mt-20"}>
            {sections.map((p, i) => (
              <Section key={i} {...p} />
            ))}
          </div>
        </>
      ) : (
        <Said work={work} notes={sections} />
      )}

      {next && (
        <div className="mt-12 border-t border-ink pt-5 lg:mt-20 print:hidden">
          <Peek work={next} label="Next" className="grid-12" />
        </div>
      )}
      {previous && (
        <p className="narrow mt-10 border-t border-line pt-1.5 text-note md:hidden print:hidden">
          <Link href={previous.href} rel="prev" className={step}>
            Previous: {previous.label}
          </Link>
        </p>
      )}
    </article>
  )
}
