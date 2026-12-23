"use client"

import { useState, type CSSProperties } from "react"
import patches from "@/data/figures/landed.json"

const PROJECTS = ["LLVM", "Triton", "PyTorch"].map((repo) => ({ repo, prs: patches.filter((p) => p.repo === repo) }))

/** "[mlir][memref] Fix mem2reg crash" without the tags in front, which only its project can read */
const plain = (title: string) => title.replace(/^(\[[^\]]+\])+ /, "")
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })

/**
 * Every patch that landed, one block each, under the project that took it. They fill in the order they
 * landed. On a phone a block has no room for its title: a tap writes it under the figure.
 */
export function Landed() {
  const [at, setAt] = useState(patches[patches.length - 1])
  return (
    <>
      <div className="space-y-4 md:grid md:grid-cols-3 md:gap-x-5 md:space-y-0 lg:gap-x-10">
        {PROJECTS.map(({ repo, prs }) => (
          <section key={repo} aria-label={`${prs.length} patches landed in ${repo}`}>
            <h3 className="flex items-baseline justify-between gap-x-3 text-body md:text-work">
              {repo}
              <span className="narrow text-data font-normal tracking-normal text-mute md:text-note">
                {prs.length} patches landed
                {repo === "LLVM" && <span className="max-lg:hidden">, all in MLIR</span>}
              </span>
            </h3>
            <ol role="list" className="mt-1.5 grid grid-cols-7 gap-[2px] md:mt-3 md:block md:space-y-[2px]">
              {prs.map((p) => (
                <li key={p.n}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (window.innerWidth >= 768) return
                      e.preventDefault()
                      setAt(p)
                    }}
                    className={`landed narrow flex h-11 items-center text-note text-paper md:px-2.5 md:h-[clamp(2.5rem,calc((100svh-30rem)/7),3.5rem)] lg:px-3.5 ${p === at ? "landed-at" : ""}`}
                    style={{ "--at": patches.indexOf(p) } as CSSProperties}
                  >
                    <span className="line-clamp-2 text-balance leading-[1.2] max-md:sr-only">{plain(p.title)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="narrow mt-3 min-h-[4.35em] text-note md:hidden" aria-live="polite">
        <span className="font-semibold">{plain(at.title)}.</span> {at.repo}, {day(at.to)}.{" "}
        <a href={at.url} target="_blank" rel="noopener noreferrer" className="link inline-block py-1">
          Open on GitHub
        </a>
      </p>
      <p className="narrow mt-3 text-note text-mute max-md:hidden">Each block opens its pull request on GitHub. PyTorch&apos;s bot closes a pull request when it lands it.</p>
    </>
  )
}
