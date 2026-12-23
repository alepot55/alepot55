import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { FIGURES } from "@/components/figures"
import { SECTION_FIGURES } from "@/components/figures/sections"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { Peek } from "@/components/peek"
import { Links } from "@/components/work"
import { readContent, type Kind } from "@/lib/content-utils"
import { pages, type Item } from "@/lib/entries"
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
  body: string
  /** `::figure name`, or one or more `::work id`, each on a line of its own */
  figure: ReactNode
}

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
      return { heading: p.match(/^## (.+)\n/)?.[1] ?? null, body: body.trim(), figure }
    })
}

function page(id: string): Item {
  const found = pages().find((p) => p.id === id)
  if (!found) throw new Error(`no page for ${id}`)
  return found
}

/** a table or a block of code needs the width of the figures */
const wide = (body: string) => /^(\||```)/m.test(body)

function Section({ heading, body, figure }: Part) {
  const title = heading && (
    <h2 className="text-balance text-lead font-semibold leading-snug">
      <MarkdownRenderer inline content={heading} />
    </h2>
  )
  const text = body && <MarkdownRenderer content={body} />

  if (!figure)
    return (
      <section className="grid-12 gap-y-3 border-t border-line py-7 lg:py-12">
        <div className="lg:col-span-4">{title}</div>
        <div className="min-w-0 max-w-[46rem] lg:col-span-8 lg:col-start-5">{text}</div>
      </section>
    )
  // name, figure, words, as everywhere. On a wide screen the words stay beside a tall figure
  return (
    <section className="grid-12 border-t border-line py-10 lg:grid-rows-[auto_1fr] lg:py-20">
      <div className="lg:col-span-4">{title}</div>
      <div className="mt-6 min-w-0 lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:mt-1">
        <div className="figure">{figure}</div>
        {wide(body) && <div className="mt-8 max-w-[46rem]">{text}</div>}
      </div>
      {!wide(body) && <div className="mt-6 min-w-0 max-w-read lg:sticky lg:top-20 lg:col-span-4 lg:mt-4 lg:self-start">{text}</div>}
    </section>
  )
}

const step = "link inline-block py-3"

/**
 * One work on its own page, on the grid of the home page: words at the left and figures at the
 * right, first for the work, then for each claim of the write-up. The next work closes the page.
 */
export function Detail({ kind, id }: { kind: Kind; id: string }) {
  const all = pages()
  const at = all.findIndex((p) => p.href === `/${kind}/${id}/`)
  const work = all[at]
  const previous = all[at - 1]
  const next = all[at + 1]
  const figure = FIGURES[id]
  const group = GROUPS.find((g) => g.entries.some((e) => e.id === id)) ?? STUDY

  return (
    <article aria-labelledby="title" data-work={work.href} className="pt-1.5 lg:pt-6">
      <div className="narrow flex justify-between gap-6 text-note">
        <Link href={`/#${id}`} className={step}>
          {group.label}
        </Link>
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

      <header className="mt-3 lg:mt-5">
        <h1 id="title" data-part="title" className="w-fit max-w-[30ch] text-page">
          {glue(work.title)}
        </h1>
        <p className="narrow mt-3 text-note text-mute lg:mt-4">{work.meta}</p>
      </header>

      <div className="grid-12 mt-7 lg:mt-10">
        {figure && (
          <div data-part="figure" className="figure min-w-0 lg:order-last lg:col-span-8">
            {figure}
          </div>
        )}
        <div className={figure ? "max-lg:mt-6 lg:sticky lg:top-20 lg:col-span-4 lg:self-start" : "lg:col-span-8 lg:col-start-5"}>
          <p className={figure ? "max-w-read" : "max-w-[34ch] text-work"}>{glue(work.text)}</p>
          <Links links={work.links} note={work.note} className="mt-1.5 items-baseline [&_a]:py-3" />
        </div>
      </div>

      <div className="mt-16 lg:mt-24">
        {parts(readContent(kind, id)).map((p, i) => (
          <Section key={i} {...p} />
        ))}
        {work.tools && (
          <p className="grid-12 border-t border-line py-8 text-note text-mute">
            <span className="narrow lg:col-span-8 lg:col-start-5">Made with {work.tools.join(", ")}.</span>
          </p>
        )}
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
