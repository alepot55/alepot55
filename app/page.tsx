import type { ReactNode } from "react"
import { Client } from "@/components/client"
import { HOME_FIGURES, PLAYABLE } from "@/components/figures"
import { Teams } from "@/components/figures/counts"
import { Parcels } from "@/components/figures/parcels"
import { Removed } from "@/components/figures/removed"
import { Tools } from "@/components/figures/tools"
import { Years } from "@/components/figures/years"
import { Hero } from "@/components/hero"
import { Row } from "@/components/row"
import { Section } from "@/components/section"
import { Links, ReadMore, Work } from "@/components/work"
import { achievements } from "@/data/achievements"
import { skills } from "@/data/skills"
import { degrees, item } from "@/lib/entries"
import { GROUPS, PRIZES, STUDY, TOOLS } from "@/lib/works"

/** the works that name their tools, in the order of the site */
const WORKS = GROUPS.flatMap((g) => g.entries.map((e) => ({ ...item(e), client: g.id === "experience" })))
  .filter((w) => w.tools)
  .map((w) => ({ id: w.id, label: w.label, href: w.href!, tools: w.tools!, client: w.client }))
const uses = (tool: string) => WORKS.filter((w) => w.tools.includes(tool)).length

/** the tools of more than one work, those of the works for clients first, and the most used first in each work */
const SHARED = [...new Set(WORKS.flatMap((w) => [...w.tools].sort((a, b) => uses(b) - uses(a))))].filter((t) => uses(t) > 1)
/** what only one work for a client uses, and the skills that are in no list above */
const ONLY = WORKS.filter((w) => w.client).map((w) => ({ label: w.label, tools: w.tools.filter((t) => uses(t) === 1) }))
const OTHER = Object.values(skills)
  .flat()
  .filter((s) => !SHARED.includes(s) && !ONLY.some((o) => o.tools.includes(s)))

/**
 * The works for clients, edge to edge. The list above has used their maps, so each has another figure here. The
 * one at BCG X is confidential, and has words.
 */
const CLIENTS: Record<string, ReactNode> = {
  "bcg-x": null,
  pvsite: <Parcels />,
  "energy-forecast": <Removed />,
}

/** the pictures, which go to the edge of the screen. A chart keeps the margin */
const EDGE = new Set(["perivallon-thesis", "slam-gaussian-splatting"])

export default function Page() {
  return (
    <>
      <Hero />

      {GROUPS.map((g) => {
        const leads = g.entries.filter((e) => e.lead)
        const rest = g.entries.filter((e) => !e.lead)
        // beside works that take a row they are the smaller ones
        const small = leads.length > 0 && rest.length > 2
        const clients = g.id === "experience"
        return (
          <Section key={g.id} id={g.id} label={g.label} contents={clients ? undefined : g.entries} follows={clients}>
            <div className={`space-y-14 md:space-y-20 lg:space-y-28 ${leads.length ? "[&>:first-child]:border-t-0 [&>:first-child]:pt-0" : ""}`}>
              {leads.map((e) =>
                e.id in CLIENTS ? (
                  <Client key={e.id} work={item(e)} over={e.id === "pvsite"}>
                    {CLIENTS[e.id]}
                  </Client>
                ) : (
                  <Work key={e.id} work={item(e)} lead edge={EDGE.has(e.id)} opens={!PLAYABLE.has(e.id) || (e.id === "upstream-compilers" && "phone")}>
                    {HOME_FIGURES[e.id]}
                  </Work>
                ),
              )}
              {rest.length > 0 && (
                <div className={small ? "border-t border-line pt-5" : leads.length ? "max-md:!mt-7" : "max-md:-mt-3"}>
                  {small && <p className="smaller-name text-work font-semibold md:mb-10">Smaller works</p>}
                  <Row
                    id={g.id}
                    className={`md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-16 lg:gap-x-10 lg:gap-y-20 ${["", "", "", "xl:grid-cols-3", "xl:grid-cols-4"][rest.length]}`}
                  >
                    {rest.map((e) => (
                      <Work key={e.id} work={item(e)} small={small} opens={!PLAYABLE.has(e.id)}>
                        {HOME_FIGURES[e.id]}
                      </Work>
                    ))}
                  </Row>
                </div>
              )}
            </div>
          </Section>
        )
      })}

      <Section id={STUDY.id} label={STUDY.label}>
        <Years />
        <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-10">
          {degrees().map((d) => (
            <article key={d.id} id={d.id} className="border-t border-line pt-5">
              <h3 className="text-work">{d.title}</h3>
              <p className="narrow mt-1.5 text-note text-mute">{d.meta}</p>
              <p className="mt-4 max-w-read">{d.text}</p>
              <Links className="mt-1.5" first={<ReadMore href={d.href!} title={d.title} />} />
            </article>
          ))}
        </div>
      </Section>

      <Section id={PRIZES.id} label={PRIZES.label}>
        <ul role="list" className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-10">
          {achievements.map((a) => (
            <li key={a.id} className="border-t border-line pt-5">
              <h3 className="text-lead">{a.title}</h3>
              <p className="narrow mt-1 text-note text-mute">
                {a.organization}, {a.date}
              </p>
              <p className="mt-3 max-w-read">{a.description}</p>
              <Links links={a.links} />
              {a.id === "airlab-competition" && <Teams />}
            </li>
          ))}
        </ul>
      </Section>

      <Section id={TOOLS.id} label={TOOLS.label}>
        <Tools works={WORKS} tools={SHARED} />
        <p className="mt-8 max-w-[46rem]">
          {ONLY.map((o) => `Only in ${o.label}: ${o.tools.join(", ")}. `)}
          In courses, or in one other work: {OTHER.join(", ")}.
        </p>
      </Section>
    </>
  )
}
