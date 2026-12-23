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
import { projects } from "@/data/projects"
import { skills } from "@/data/skills"
import { degrees, item, pages } from "@/lib/entries"
import { GROUPS, PRIZES, STUDY, TOOLS } from "@/lib/works"

// tools used in more than one work, most used first
function sharedTools(): string[] {
  const count = new Map<string, number>()
  for (const p of projects) for (const t of p.technologies) count.set(t, (count.get(t) ?? 0) + 1)
  return [...count].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([t]) => t)
}

// the skills that are not in the table
function otherTools(): string[] {
  const shared = new Set(sharedTools())
  return Object.values(skills).flat().filter((s) => !shared.has(s))
}

/**
 * The works for clients, edge to edge. The list above has used their maps, so each has another figure here. The
 * one at BCG X is confidential, and has words.
 */
const CLIENTS: Record<string, ReactNode> = {
  "bcg-x": null,
  pvsite: <Parcels />,
  "energy-forecast": <Removed />,
}

export default function Page() {
  const label = new Map(GROUPS.flatMap((g) => g.entries).map((e) => [e.id, e.label]))
  const works = pages()
    .filter((w) => w.tools)
    .map((w) => ({ id: w.id, label: label.get(w.id)!, href: w.href!, tools: w.tools! }))

  return (
    <>
      <Hero />

      {GROUPS.map((g) => {
        const leads = g.entries.filter((e) => e.lead)
        const rest = g.entries.filter((e) => !e.lead)
        return (
          <Section key={g.id} id={g.id} label={g.label} contents={g.entries}>
            <div className="space-y-14 md:space-y-16 lg:space-y-24">
              {leads.map((e) =>
                e.id in CLIENTS ? (
                  <Client key={e.id} work={item(e)} over={e.id === "pvsite"}>
                    {CLIENTS[e.id]}
                  </Client>
                ) : (
                  <Work key={e.id} work={item(e)} lead opens={!PLAYABLE.has(e.id) || (e.id === "upstream-compilers" && "phone")}>
                    {HOME_FIGURES[e.id]}
                  </Work>
                ),
              )}
              {rest.length > 0 && (
                <div className={leads.length ? "max-md:!mt-7" : "max-md:-mt-3"}>
                <Row id={g.id} className={`md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-16 lg:gap-x-10 lg:gap-y-20 ${rest.length > 2 ? "xl:grid-cols-3" : ""}`}>
                  {rest.map((e) => (
                    <Work key={e.id} work={item(e)} opens={!PLAYABLE.has(e.id)}>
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
        <Tools works={works} tools={sharedTools()} />
        <p className="mt-8 max-w-read">Also used, in courses or in one work only: {otherTools().join(", ")}.</p>
      </Section>
    </>
  )
}
