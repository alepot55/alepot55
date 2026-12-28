import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Removed } from "@/app/projects/energy-forecast/figures/removed"
import { Parcels } from "@/app/projects/pvsite/figures/parcels"
import { Client } from "@/components/home/client"
import { FIGURES } from "@/components/home/figures"
import { Hero } from "@/components/home/hero"
import { Person } from "@/components/home/person"
import { Row } from "@/components/home/row"
import { Section } from "@/components/home/section"
import { Teams } from "@/components/home/teams"
import { Tools } from "@/components/home/tools"
import { Links, ReadMore, Work } from "@/components/home/work"
import { Years } from "@/components/home/years"
import { Whole } from "@/components/site/whole"
import { achievements } from "@/data/achievements"
import { glue, markdownOf, siteUrl } from "@/lib/site"
import type { Achievement } from "@/lib/types"
import { COURSES, ONCE, ONLY, SHARED, USERS } from "@/lib/tools"
import { DEGREES, GROUPS, PRIZES, STUDY, TOOLS } from "@/lib/works"

export const metadata: Metadata = { alternates: { canonical: `${siteUrl}/`, types: { "text/markdown": markdownOf("/") } } }

/**
 * The works for clients, edge to edge. The list above has used their maps, so each has another figure here. The
 * one at BCG X is confidential, and has words.
 */
const CLIENTS: Record<string, ReactNode> = {
  "bcg-x": null,
  pvsite: <Parcels />,
  "energy-forecast": <Removed />,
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
      <Person />
      <Hero />

      {GROUPS.map((g) => {
        const leads = g.entries.filter((e) => e.lead)
        const rest = g.entries.filter((e) => !e.lead)
        // beside works that take a row they are the smaller ones, with one line of words each, and so are more than two
        const under = leads.length > 0 && rest.length > 0
        const small = under || rest.length > 2
        const clients = g.id === "experience"
        return (
          <Section key={g.id} id={g.id} label={g.label} contents={clients ? undefined : g.entries.map((e) => e.work)} follows={clients}>
            <div className={`space-y-14 md:space-y-20 ${leads.length ? "[&>:first-child]:border-t-0 [&>:first-child]:pt-0" : ""}`}>
              {leads.map(({ work, edge, touch }) =>
                work.id in CLIENTS ? (
                  <Client key={work.id} work={work} over={work.id === "pvsite"}>
                    {CLIENTS[work.id]}
                  </Client>
                ) : (
                  <Work key={work.id} work={work} lead edge={edge} opens={!touch || (touch === "wide" && "phone")}>
                    {FIGURES[work.id]}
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
                    {rest.map(({ work, touch, span = "xl:col-span-3" }) => (
                      <Work key={work.id} work={work} small={small} span={`${span.startsWith("md:") ? "" : "md:col-span-6"} ${span}`} opens={!touch}>
                        {FIGURES[work.id]}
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
          {DEGREES.map((d) => (
            <article key={d.id} id={d.id} className="border-t border-line pt-5">
              <h3 className="text-work">{glue(d.title)}</h3>
              <p className="narrow mt-1.5 text-note text-mute">{d.meta}</p>
              <p className="mt-4 max-w-read">{glue(d.description)}</p>
              <Links className="mt-1.5" first={<ReadMore href={d.href} title={d.title} />} />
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
              {headline}{" "}
              <span className="text-mute">
                <Whole>{subject}</Whole>
              </span>
            </p>
            <p className="mt-5 max-w-[40rem]">{glue(about)}</p>
            <Links links={paper.links} />
          </div>
        </article>
        <div className="grid-12 mt-10 gap-y-10 lg:mt-12">
          {prizes.map((a) => (
            <article key={a.id} className={`border-t border-line pt-5 ${a.id === "airlab-competition" ? "lg:col-span-8 lg:row-span-2" : "lg:col-span-4"}`}>
              <Prize {...a} />
              {a.id === "airlab-competition" && <Teams />}
              <p className="mt-3 max-w-read">{glue(a.description)}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id={TOOLS.id} label={TOOLS.label}>
        <Tools works={USERS} shared={SHARED} single={[...ONLY.map((o) => ({ where: `Only in ${o.label}`, tools: o.tools })), { where: "In one other work", tools: ONCE, mixed: true }]} courses={COURSES} />
      </Section>
    </>
  )
}
