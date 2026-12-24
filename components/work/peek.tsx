import type { ReactNode } from "react"
import Link from "next/link"
import { FIGURES } from "@/components/home/figures"
import { ChessStill } from "@/app/projects/chessboard-js/figures/chess-still"
import { glue } from "@/lib/site"
import type { Work } from "@/lib/types"

/** `inert` is an HTML attribute React 18 does not know yet */
const still = { inert: "" } as Record<string, string>

/**
 * A work seen from another page: its name, whose it is, and its figure as a picture, whole. The whole block opens it. Two beside
 * each other have their words and their figures level.
 */
export function Peek({ work, label, className = "" }: { work: Work; label?: string; className?: string }) {
  // the board that plays is 90 KB of rules, for a picture nobody can touch
  const figure: ReactNode = work.id === "chessboard-js" ? <div className="max-w-[28rem]"><ChessStill /></div> : FIGURES[work.id]
  return (
    <article data-work={work.href} className={`group relative ${label ? "" : "sm:row-span-2 sm:grid sm:grid-cols-1 sm:grid-rows-subgrid sm:gap-y-0"} ${className}`}>
      <div className={!label ? "" : figure ? "lg:col-span-4" : "lg:col-span-12"}>
        {label && <p className="narrow mb-1 text-note text-mute">{label}</p>}
        <h3 data-part="title" className={`w-fit ${label ? "lead-name" : "text-work"}`}>
          <Link href={work.href} className="after:absolute after:inset-0 after:content-[''] group-hover:text-out">
            {glue(work.title)}
          </Link>
        </h3>
        <p className="narrow mt-1.5 text-note text-mute">{work.meta}</p>
        <p className={`max-w-read ${label ? "mt-3" : "mt-2"}`}>{glue(work.summary)}</p>
      </div>
      {figure && (
        <div data-part="figure" className={`figure on-home peek mt-6 min-w-0 ${label ? "lg:col-span-8 lg:mt-0" : ""}`} aria-hidden="true" {...still}>
          {figure}
        </div>
      )}
    </article>
  )
}
