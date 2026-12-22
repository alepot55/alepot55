import type { ReactNode } from "react"
import Link from "next/link"
import { FIGURES } from "@/components/figures"
import { Teams } from "@/components/figures/counts"
import { Tools } from "@/components/figures/tools"
import { Years } from "@/components/figures/years"
import { Links, Work } from "@/components/work"
import { achievements } from "@/data/achievements"
import { projects } from "@/data/projects"
import { skills } from "@/data/skills"
import { degrees, item, pages } from "@/lib/entries"
import { GROUPS, type Entry } from "@/lib/works"

/** full works take the column, halves pair up */
function rows(entries: Entry[]): Entry[][] {
  const out: Entry[][] = []
  for (const e of entries) {
    const last = out[out.length - 1]
    if (e.half && last?.length === 1 && last[0].half) last.push(e)
    else out.push([e])
  }
  return out
}

function block(entry: Entry): ReactNode {
  const w = item(entry)
  return (
    <Work key={w.id} id={w.id} title={w.title} meta={w.meta} text={w.text} href={w.href} links={w.links} layout={entry.half ? "half" : entry.aside ? "aside" : "wide"}>
      {FIGURES[w.id]}
    </Work>
  )
}

// a tool earns a row when more than one work used it
function sharedTools(): string[] {
  const count = new Map<string, number>()
  for (const p of projects) for (const t of p.technologies) count.set(t, (count.get(t) ?? 0) + 1)
  return [...count].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([t]) => t)
}

// everything else in data/skills.ts, so nothing is claimed twice
function otherTools(): string[] {
  const shared = new Set(sharedTools())
  return Object.values(skills).flat().filter((s) => !shared.has(s))
}

export default function Page() {
  const works = pages()
    .filter((w) => w.tools)
    .map((w) => ({ id: w.id, title: w.title, href: w.href!, tools: w.tools! }))

  return (
    <>
      {/* on wide screens this line stands under the name, in the index */}
      <p className="mb-4 text-note text-mute lg:hidden">Forward Deployed AI Engineer, BCG X, Milan</p>
      <div className="space-y-[5.5rem] lg:space-y-[8.5rem]">
        {GROUPS.slice(0, -1).map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-label`}>
            <h2 id={`${g.id}-label`} className="sr-only">
              {g.label}
            </h2>
            <div className="space-y-[5.5rem] lg:space-y-[8.5rem]">
            {rows(g.entries).map((row) =>
              row.length === 1 ? (
                block(row[0])
              ) : (
                <div key={row[0].id} className="grid gap-x-10 gap-y-[5.5rem] xl:gap-x-14 md:grid-cols-2">
                  {row.map(block)}
                </div>
              ),
            )}
            </div>
          </section>
        ))}

        <section aria-labelledby="degrees-title" id="education">
          <Years />
          <h2 id="degrees-title" className="mt-8 text-work">
            Degrees
          </h2>
          <div className="mt-5 grid gap-x-10 gap-y-10 md:grid-cols-2 xl:gap-x-14">
            {degrees().map((d) => (
              <article key={d.id} id={d.id}>
                <p className="text-page">110/110{d.id.startsWith("bsc") && <span className="ml-3 text-lead">cum laude</span>}</p>
                <h3 className="mt-3 text-lead">{d.title}</h3>
                <p className="narrow mt-1 text-note text-mute">{d.meta}</p>
                <p className="mt-3">{d.text}</p>
                <Links
                  className="mt-1.5"
                  first={
                    <Link href={d.href!} className="link inline-block py-2.5 font-semibold">
                      Read more<span className="sr-only"> about the {d.title}</span>
                    </Link>
                  }
                />
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="prizes-title" id="achievements">
          <Teams />
          <h2 id="prizes-title" className="mt-6 text-work">
            Third of 193 teams, and three more
          </h2>
          <ul role="list" className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2 xl:gap-x-14">
            {achievements.map((a) => (
              <li key={a.id}>
                <h3 className="text-body">{a.title}</h3>
                <p className="narrow mt-1 text-note text-mute">
                  {a.organization}, {a.date}
                </p>
                <p className="mt-2">{a.description}</p>
                <Links links={a.links} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tools-title" id="skills">
          <Tools works={works} tools={sharedTools()} />
          <h2 id="tools-title" className="mt-6 text-work">
            What each work was made with
          </h2>
          <p className="mt-3 max-w-read">Also used, in courses or in one work only: {otherTools().join(", ")}.</p>
        </section>
      </div>
    </>
  )
}
