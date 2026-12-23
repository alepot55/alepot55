import type { Metadata } from "next"
import Link from "next/link"
import { FIGURES, MORE_FIGURES } from "@/components/figures"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { Links } from "@/components/work"
import { readContent, type Kind } from "@/lib/content-utils"
import { pages, type Item } from "@/lib/entries"
import { glue, preview, siteUrl } from "@/lib/site"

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

/** the write-up, cut at its headings */
function parts(markdown: string): { heading: string | null; body: string }[] {
  return markdown
    .split(/^(?=## )/m)
    .filter((p) => p.trim())
    .map((p) => {
      const heading = p.match(/^## (.+)\n/)
      return heading ? { heading: heading[1], body: p.slice(heading[0].length) } : { heading: null, body: p }
    })
}

/**
 * One work on its own page, on the grid of the home page: words at the left and figures at the
 * right, then the write-up with its headings at the left.
 */
export function Detail({ kind, id }: { kind: Kind; id: string }) {
  const all = pages()
  const at = all.findIndex((p) => p.href === `/${kind}/${id}/`)
  const work = all[at]
  const previous = all[at - 1]
  const next = all[at + 1]
  const figure = FIGURES[id]

  return (
    <article aria-labelledby="title" className="pt-6 lg:pt-12">
      <header>
        <h1 id="title" className="max-w-[30ch] text-page">
          {glue(work.title)}
        </h1>
        <p className="narrow mt-3 text-note text-mute lg:mt-4">{work.meta}</p>
      </header>

      <div className="grid-12 mt-8 lg:mt-12">
        {figure && <div className="figure min-w-0 lg:order-last lg:col-span-8">{figure}</div>}
        <div className={figure ? "max-lg:mt-6 lg:col-span-4" : "lg:col-span-8"}>
          <p className="max-w-read">{glue(work.text)}</p>
          <Links links={work.links} note={work.note} className="mt-2" />
        </div>
      </div>

      {MORE_FIGURES[id]?.map((m, i) => (
        <figure key={i} className="grid-12 mt-16 border-t border-line pt-5 lg:mt-24">
          <div className="figure min-w-0 lg:order-last lg:col-span-8">{m.figure}</div>
          <figcaption className="max-w-read max-lg:mt-4 lg:col-span-4">{m.caption}</figcaption>
        </figure>
      ))}

      <div className="mt-20 lg:mt-28">
        {parts(readContent(kind, id)).map((p, i) => (
          <section key={i} className="grid-12 gap-y-4 border-t border-line py-7 lg:py-9">
            {p.heading && (
              <h2 className="text-lead font-semibold leading-snug lg:col-span-4">
                <MarkdownRenderer inline content={p.heading} />
              </h2>
            )}
            <div className="min-w-0 max-w-[46rem] lg:col-span-8 lg:col-start-5">
              <MarkdownRenderer content={p.body} />
            </div>
          </section>
        ))}
        {work.tools && (
          <p className="grid-12 border-t border-line py-7 text-note text-mute">
            <span className="narrow lg:col-span-8 lg:col-start-5">Made with {work.tools.join(", ")}.</span>
          </p>
        )}
      </div>

      <nav aria-label="Previous and next work" className="mt-16 grid grid-cols-2 gap-6 border-t border-ink pt-5 lg:mt-24">
        {previous ? (
          <Link href={previous.href!} rel="prev" className="group">
            <span className="narrow text-note text-mute">Previous</span>
            <span className="mt-1 block text-balance text-lead leading-tight group-hover:text-out">{glue(previous.title)}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={next.href!} rel="next" className="group text-right">
            <span className="narrow text-note text-mute">Next</span>
            <span className="mt-1 block text-balance text-lead leading-tight group-hover:text-out">{glue(next.title)}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
