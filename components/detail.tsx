import type { CSSProperties, ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { opening } from "@/components/figures/openings"
import { SECTION_FIGURES } from "@/components/figures/sections"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { Peek } from "@/components/peek"
import { Links } from "@/components/work"
import { readContent, type Kind } from "@/lib/content-utils"
import { pages, type Item } from "@/lib/entries"
import { ems, words } from "@/lib/measure"
import { glue, preview, siteUrl } from "@/lib/site"
import { GROUPS, STUDY } from "@/lib/works"

function find(kind: Kind, id: string): Item {
  const found = pages().find((p) => p.href === `/${kind}/${id}/`)
  if (!found) throw new Error(`no page for ${kind}/${id}`)
  return found
}

export function detailParams(kind: Kind): { id: string }[] {
  return pages()
    .filter((p) => p.href?.startsWith(`/${kind}/`))
    .map((p) => ({ id: p.id }))
}

export function detailMetadata(kind: Kind, id: string): Metadata {
  const { title, summary } = find(kind, id)
  return {
    title,
    description: summary,
    alternates: { canonical: `${siteUrl}/${kind}/${id}/` },
    openGraph: { title, description: summary, type: "article", url: `${siteUrl}/${kind}/${id}/`, images: [preview] },
    twitter: { card: "summary_large_image", title, description: summary, images: [preview] },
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

const slug = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .split("-")
    .filter(Boolean)
    .slice(0, 7)
    .join("-")

/** the write-up, cut at its headings */
function parts(markdown: string): Part[] {
  return markdown
    .split(/^(?=## )/m)
    .filter((p) => p.trim())
    .map((p) => {
      const figures: ReactNode[] = []
      const body = p.replace(/^## .+\n/, "").replace(/^::(\w+) (\S+)\n?/gm, (_, kind: string, name: string) => {
        const figure = kind === "work" ? <Peek key={name} work={page(name)} /> : SECTION_FIGURES[name]
        if (!figure) throw new Error(`the write-up asks for ::${kind} ${name}, which does not exist`)
        figures.push(figure)
        return ""
      })
      const figure = figures.length > 1 ? <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">{figures}</div> : figures[0]
      const heading = p.match(/^## (.+)\n/)?.[1] ?? null
      return { heading, slug: slug(heading ?? ""), body: body.trim(), figure }
    })
}

function page(id: string): Item {
  const found = pages().find((p) => p.id === id)
  if (!found) throw new Error(`no page for ${id}`)
  return found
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
        <div className="min-w-0 max-w-[46rem] lg:col-span-8 lg:col-start-5">{text}</div>
      </section>
    )
  // name, figure, words, as everywhere. On a wide screen the words stay beside a tall figure
  return (
    <section id={slug || undefined} className="work-section grid-12 border-t border-line py-10 lg:grid-rows-[auto_1fr] lg:py-20">
      <div className="lg:col-span-4">{title}</div>
      <div className="mt-6 min-w-0 lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:mt-1">
        <div className="figure">{figure}</div>
        {wide(body) && <div className="mt-8 max-w-[46rem]">{text}</div>}
      </div>
      {!wide(body) && <div className="mt-6 min-w-0 max-w-read lg:sticky lg:top-20 lg:col-span-4 lg:mt-5 lg:self-start">{text}</div>}
    </section>
  )
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

/**
 * What the page holds and how long it is: its headings, which are its claims, each a link. A wide screen has them beside
 * the figure. On a phone the line that counts them opens the list, so the first section stays near.
 */
function Contents({ of, length }: { of: Part[]; length: number }) {
  const headed = of.filter((p) => p.heading)
  if (headed.length < 3) return null
  const figures = headed.filter((p) => p.figure).length
  const line = [count(headed.length, "section"), figures > 0 && count(figures, "figure"), count(length, "word")].filter(Boolean).join(", ")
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
      <p className="narrow py-2 text-note text-mute max-lg:hidden">{line}</p>
      <div className="max-lg:hidden">{list}</div>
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

const step = "link inline-block py-3"

/**
 * One work on its own page, on the grid of the home page. The first screen is the work whole: its name as large as the row
 * lets it be, one line that says what it is, the figure as tall as what is left of the screen, and beside it the words and
 * the list of the sections. Then one row for each claim of the write-up. The next work closes the page.
 */
export function Detail({ kind, id }: { kind: Kind; id: string }) {
  const all = pages()
  const at = all.findIndex((p) => p.href === `/${kind}/${id}/`)
  const work = all[at]
  const previous = all[at - 1]
  const next = all[at + 1]
  const figure = opening(id)
  const group = GROUPS.find((g) => g.entries.some((e) => e.id === id)) ?? STUDY
  const markdown = readContent(kind, id)
  const sections = parts(markdown)

  return (
    <article aria-labelledby="title" data-work={work.href} className="work-page pt-1" style={{ "--em": ems(work.title) } as CSSProperties}>
      <div className="narrow flex justify-between gap-6 text-note">
        <p className="flex flex-wrap items-baseline gap-x-5">
          <Link href={`/#${id}`} className={step}>
            {group.label}
          </Link>
          <span className="text-mute max-sm:-mt-1 max-sm:pb-2">{work.meta}</span>
        </p>
        <nav aria-label="Previous and next work" className="hidden gap-6 md:flex print:hidden">
          {previous && (
            <Link href={previous.href!} rel="prev" className={step}>
              Previous<span className="sr-only">: {previous.title}</span>
            </Link>
          )}
          {next && (
            <Link href={next.href!} rel="next" className={step}>
              Next<span className="sr-only">: {next.title}</span>
            </Link>
          )}
        </nav>
      </div>

      <header>
        <h1 id="title" data-part="title" className="work-name w-fit">
          {glue(work.title)}
        </h1>
        {figure && <p className="work-what narrow text-balance text-lead">{glue(work.summary)}</p>}
      </header>

      <div className={`opening grid-12 ${figure ? "" : "mt-6 lg:mt-10"}`}>
        {figure && (
          <div data-part="figure" className="opening-figure figure min-w-0">
            {figure}
          </div>
        )}
        <div className={figure ? "opening-words pb-4" : "lg:col-span-8 lg:col-start-5"}>
          <p className={figure ? "max-w-read" : "max-w-[34ch] text-work"}>{glue(work.text)}</p>
          <Links links={work.links} note={work.note} className="mt-1 items-baseline [&_a]:py-3" />
          {work.tools && <p className="narrow mt-1 text-note text-mute">Made with {work.tools.join(", ")}.</p>}
        </div>
        {figure && <Contents of={sections} length={words(markdown)} />}
      </div>

      <div className={figure && sections.length > 2 ? "lg:mt-20" : "mt-12 lg:mt-20"}>
        {sections.map((p, i) => (
          <Section key={i} {...p} />
        ))}
      </div>

      {next && (
        <div className="mt-12 border-t border-ink pt-5 lg:mt-20 print:hidden">
          <Peek work={next} label="Next" className="grid-12" />
        </div>
      )}
      {previous && (
        <p className="narrow mt-10 border-t border-line pt-1.5 text-note md:hidden print:hidden">
          <Link href={previous.href!} rel="prev" className={step}>
            Previous: {previous.label}
          </Link>
        </p>
      )}
    </article>
  )
}
