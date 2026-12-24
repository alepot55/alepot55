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
import type { Achievement } from "@/lib/types"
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

/** the figures that go to the edge of the screen: the pictures, the longest bar, and the patches still open, which run on to today */
const EDGE = new Set(["perivallon-thesis", "slam-gaussian-splatting", "gpufsm", "upstream-compilers"])

/**
 * How much of the row a work that is not a lead takes on a wide screen, in columns of the grid. Two to a row they are never
 * equal: the wider figure is the one with more to show in its width.
 */
const SPAN: Record<string, string> = {
  "verify-cbl": "lg:col-span-4",
  agentrial: "lg:col-span-4",
  "atlas-mm": "lg:col-span-4",
  "flash-sae": "lg:col-span-5",
  // the last of five, two to a row on a tablet
  "flash-reasoning": "md:col-span-12 lg:col-span-7",
  "torch-compile-bug": "lg:col-span-7 xl:col-span-8",
  ttsem: "lg:col-span-5 xl:col-span-4",
  "independent-work": "lg:col-span-7 xl:col-span-8",
  "book-author": "lg:col-span-5 xl:col-span-4",
}

/** the paper is told by its title, "headline: subject", and then by the rest of its description */
const [paper, ...prizes] = achievements
const [, headline, subject, about] = paper.description.match(/^(.+?:) (.+?)\. (.+)$/)!

function Prize({ title, organization, date }: Achievement) {
  return (
    <>
      <h3 className="text-balance text-lead leading-tight">{title}</h3>
      <p className="narrow mt-1.5 text-note text-mute">
        {organization}, {date}
      </p>
    </>
  )
}

export default function Page() {
  return (
    <>
      <Hero />

      {GROUPS.map((g) => {
        const leads = g.entries.filter((e) => e.lead)
        const rest = g.entries.filter((e) => !e.lead)
        // beside works that take a row they are the smaller ones, with one line of words each, and so are more than two
        const under = leads.length > 0 && rest.length > 0
        const small = under || rest.length > 2
        const clients = g.id === "experience"
        return (
          <Section key={g.id} id={g.id} label={g.label} contents={clients ? undefined : g.entries} follows={clients}>
            <div className={`space-y-14 md:space-y-20 ${leads.length ? "[&>:first-child]:border-t-0 [&>:first-child]:pt-0" : ""}`}>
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
                <div className={under ? "border-t border-line pt-5" : "max-md:-mt-3"}>
                  {under && <p className="smaller-name text-work font-semibold md:mb-7">Smaller works</p>}
                  <Row
                    id={g.id}
                    className="md:grid md:grid-cols-12 md:gap-x-8 md:gap-y-12 lg:gap-x-10 lg:gap-y-14"
                  >
                    {rest.map((e) => (
                      <Work key={e.id} work={item(e)} small={small} span={`${SPAN[e.id]?.startsWith("md:") ? "" : "md:col-span-6"} ${SPAN[e.id] ?? "xl:col-span-3"}`} opens={!PLAYABLE.has(e.id)}>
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
        <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-10">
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
        {/* the paper has no picture: its title takes the place of one, as at BCG X */}
        <article className="grid-12 gap-y-4 border-t border-line pt-5">
          <header className="lg:col-span-4">
            <Prize {...paper} />
          </header>
          <div className="lg:col-span-8">
            <p className="client-says">
              {headline} <span className="text-mute">{subject}</span>
            </p>
            <p className="mt-5 max-w-[40rem]">{about}</p>
            <Links links={paper.links} />
          </div>
        </article>
        <div className="grid-12 mt-10 gap-y-10 lg:mt-12">
          {prizes.map((a) => (
            <article key={a.id} className={`border-t border-line pt-5 ${a.id === "airlab-competition" ? "lg:col-span-8 lg:row-span-2" : "lg:col-span-4"}`}>
              <Prize {...a} />
              {a.id === "airlab-competition" && <Teams />}
              <p className="mt-3 max-w-read">{a.description}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id={TOOLS.id} label={TOOLS.label}>
        <Tools works={WORKS} tools={SHARED} />
        <dl className="grid-12 mt-8 gap-y-5">
          {[...ONLY.map((o) => ({ where: `Only in ${o.label}`, tools: o.tools })), { where: "In courses, or in one other work", tools: OTHER }].map((o) => (
            <div key={o.where} className="lg:col-span-4">
              <dt className="narrow text-note text-mute">{o.where}</dt>
              <dd className="mt-1">{o.tools.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  )
}
