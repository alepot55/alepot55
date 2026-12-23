import type { CSSProperties } from "react"
import upstream from "@/data/figures/upstream.json"

const landed = upstream.filter((p) => p.state === "landed").sort((a, b) => a.to!.localeCompare(b.to!))
export const LANDED = landed.length
const PROJECTS = ["LLVM", "Triton", "PyTorch"].map((repo) => ({ repo, prs: landed.filter((p) => p.repo === repo) }))

/** "[mlir][memref] Fix mem2reg crash" without the tags in front, which only its project can read */
const plain = (title: string) => title.replace(/^(\[[^\]]+\])+ /, "")

/** Every patch that landed, one block each, under the project that took it. They fill in the order they landed. */
export function Landed() {
  return (
    <>
      <div className="grid grid-cols-3 gap-x-1.5 md:gap-x-5 lg:gap-x-10">
        {PROJECTS.map(({ repo, prs }) => (
          <section key={repo} aria-label={`${prs.length} patches landed in ${repo}`}>
            <h3 className="items-baseline justify-between gap-x-3 text-body md:flex md:text-work">
              {repo}
              <span className="narrow block text-data font-normal tracking-normal text-mute md:text-note">
                {prs.length} patches landed
                {repo === "LLVM" && <span className="max-lg:hidden">, all in MLIR</span>}
              </span>
            </h3>
            <ol role="list" className="mt-2 space-y-[2px] md:mt-3">
              {prs.map((p) => (
                <li key={p.n}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="landed narrow flex h-10 items-center px-2.5 text-note text-paper md:h-[clamp(2.5rem,calc((100svh-30rem)/7),3.5rem)] lg:px-3.5"
                    style={{ "--at": landed.indexOf(p) } as CSSProperties}
                  >
                    {/* a phone has room for the number, a wider screen for the title */}
                    <span className="md:hidden" aria-hidden="true">
                      #{p.n}
                    </span>
                    <span className="line-clamp-2 text-balance leading-[1.2] max-md:sr-only">{plain(p.title)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="narrow mt-3 text-data text-mute md:text-note">
        Each block opens its pull request on GitHub. PyTorch&apos;s bot closes a pull request when it lands it.
      </p>
    </>
  )
}
