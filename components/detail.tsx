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

// a tall figure keeps the width it has on the home page
const NARROW = new Set(["gpufsm", "bcg-x", "chessboard-js", "energy-forecast", "music-genre-classification", "independent-work", "book-author", "agentrial", "verify-cbl", "flash-sae", "flash-reasoning"])

/** One work on its own page: its figure, the second figures, the write-up. */
export function Detail({ kind, id }: { kind: Kind; id: string }) {
  const all = pages()
  const at = all.findIndex((p) => p.href === `/${kind}/${id}/`)
  const work = all[at]
  const previous = all[at - 1]
  const next = all[at + 1]

  return (
    <article aria-labelledby="title">
      <header className="pt-4 lg:pt-0">
        <h1 id="title" className="max-w-[18ch] text-page">
          {glue(work.title)}
        </h1>
        <p className="narrow mt-4 text-note text-mute">{work.meta}</p>
        <p className="mt-6 max-w-[44rem] sm:text-lead">{glue(work.text)}</p>
        <Links links={work.links} note={work.note} className="mt-3" />
      </header>

      {FIGURES[id] && <div className={`mt-10 lg:mt-14 ${NARROW.has(id) ? "max-w-[44rem]" : ""}`}>{FIGURES[id]}</div>}

      {MORE_FIGURES[id]?.map((m, i) => (
        <figure key={i} className="mt-16 max-w-[44rem]">
          {m.figure}
          {m.caption && <figcaption className="mt-4 text-note text-mute">{m.caption}</figcaption>}
        </figure>
      ))}

      <div className="mt-20 max-w-read lg:mt-24">
        <MarkdownRenderer content={readContent(kind, id)} />
        {work.tools && (
          <p className="narrow mt-14 text-note text-mute">Made with {work.tools.join(", ")}.</p>
        )}
      </div>

      <nav aria-label="Previous and next work" className="mt-20 grid grid-cols-2 gap-6 border-t border-ink pt-5 lg:mt-28">
        {previous ? (
          <Link href={previous.href!} className="group">
            <span className="narrow text-note text-mute">Previous</span>
            <span className="mt-1 block text-balance text-lead leading-tight group-hover:text-out">{glue(previous.title)}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={next.href!} className="group text-right">
            <span className="narrow text-note text-mute">Next</span>
            <span className="mt-1 block text-balance text-lead leading-tight group-hover:text-out">{glue(next.title)}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
