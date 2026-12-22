import type { Metadata } from "next"
import Link from "next/link"
import { FIGURES, MORE_FIGURES } from "@/components/figures"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { Links } from "@/components/work"
import { readContent } from "@/lib/content-utils"
import { pages, type Item } from "@/lib/entries"
import { glue, preview, siteUrl } from "@/lib/site"

type Kind = "projects" | "experience" | "education"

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
  const { title, summary, text } = find(kind, id)
  return {
    title,
    description: `${summary}. ${text}`.slice(0, 300),
    alternates: { canonical: `${siteUrl}/${kind}/${id}/` },
    openGraph: { title, description: summary, type: "article", url: `${siteUrl}/${kind}/${id}/`, images: [preview] },
    twitter: { card: "summary_large_image", title, description: summary, images: [preview] },
  }
}

// a tall figure keeps the width it has on the home page
const NARROW = new Set(["energy-forecast", "music-genre-classification", "independent-work", "book-author", "agentrial", "verify-cbl", "flash-sae", "flash-reasoning", "concepthub-ai"])

/** One work on its own page: the same figure, the facts, the second figure, the write-up. */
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
          {work.title}
        </h1>
        <p className="narrow mt-4 text-note text-mute">{work.meta}</p>
        <p className="mt-6 max-w-[44rem] text-lead">{glue(work.text)}</p>
        <Links links={work.links} className="mt-3" />
      </header>

      {FIGURES[id] && <div className={`mt-12 lg:mt-16 ${NARROW.has(id) ? "max-w-[44rem]" : ""}`}>{FIGURES[id]}</div>}

      {work.highlights && (
        <dl className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {work.highlights.map((h) => (
            <div key={h.label} className="flex flex-col">
              <dt className="order-2 mt-2">
                {h.label}
                {h.note && <span className="narrow mt-1 block text-note text-mute">{h.note}</span>}
              </dt>
              <dd className="narrow order-1 text-[2.25rem] font-medium leading-none tracking-[-0.02em]">{h.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {MORE_FIGURES[id]?.map((m) => (
        <figure key={m.caption} className="mt-16 max-w-[44rem]">
          {m.figure}
          <figcaption className="mt-4 text-note text-mute">{m.caption}</figcaption>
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
            <span className="mt-1 block text-lead leading-tight group-hover:text-out">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={next.href!} className="group text-right">
            <span className="narrow text-note text-mute">Next</span>
            <span className="mt-1 block text-lead leading-tight group-hover:text-out">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
