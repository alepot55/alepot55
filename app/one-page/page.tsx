import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Province } from "@/app/projects/pvsite/figures/province"
import { By } from "@/components/figures/by"
import { achievements } from "@/data/achievements"
import { skills } from "@/data/skills"
import { CONTACT, JOB, ROLE } from "@/lib/contact"
import { glue, siteUrl } from "@/lib/site"
import { COURSES, ONLY, SHARED } from "@/lib/tools"
import type { Work } from "@/lib/types"
import { DEGREES, GROUPS, PRIZES, STUDY, TOOLS } from "@/lib/works"
import { Print } from "./print"

const description = "The works of this site on one page, to read on a sheet of paper."

// The end of every page links it. Like the page to play on, it is in no search engine: it repeats the first page
export const metadata: Metadata = {
  // the name of the file, when it is saved
  title: { absolute: "Alessandro Potenza, one page" },
  description,
  alternates: { canonical: `${siteUrl}/one-page/` },
  openGraph: { title: "Alessandro Potenza, one page", description, url: `${siteUrl}/one-page/`, images: [] },
  robots: { index: false, follow: true },
}

const [email, ...rest] = CONTACT
/** an address as it is written on paper */
const written = (href: string) => href.replace(/^(mailto:|https:\/\/)/, "")

/** The tools by area, then what only a work for a client uses, and last what comes from courses. */
const areas = Object.entries(skills).map(([area, names]) => [area, names.filter((t) => !COURSES.includes(t))] as const)
const LISTS = [...areas, ["For clients", ONLY.flatMap((o) => o.tools).filter((t) => !areas.some(([, names]) => names.includes(t)))], ["In courses", COURSES]] as const

/** The tools of a work, a cell for each of SHARED: black where it was used. */
function Cells({ tools }: { tools: string[] }) {
  return SHARED.map((t) => <span key={t} className="one-cell" data-used={tools.includes(t) ? "" : undefined} aria-hidden="true" />)
}

/** Their names, over the cells. The first work has none to show, so they stand in its row. */
function Names() {
  return SHARED.map((t) => (
    <span key={t} className="one-tool" aria-hidden="true">
      {t}
    </span>
  ))
}

/** One work, one line. A work for a client also says whose it is, and the one at BCG X says what was built: its line is the role. */
function Row({ work: { href, label, meta, summary, brief, tools }, lead, client }: { work: Work; lead?: boolean; client: boolean }) {
  const job = client && !tools
  return (
    <li className={`one-row ${client ? "one-client" : lead ? "one-lead" : ""}`}>
      <div className="one-words">
        <Link href={href} prefetch={false} className="one-label hover:text-out max-md:link">
          {glue(label)}
        </Link>
        {client && <p className="text-mute">{job ? summary : meta}</p>}
        <p className="one-line">{glue(job && brief ? brief : summary)}</p>
      </div>
      {tools ? <Cells tools={tools} /> : job && <Names />}
    </li>
  )
}

/**
 * The site on one sheet: exactly one, A4 or Letter, and tests/browser/pages.mjs counts it. All of it comes from the files the
 * other pages read, so it is never behind them.
 */
export default function Page() {
  return (
    <article className="one-page narrow" style={{ "--tools": SHARED.length } as CSSProperties}>
      <header className="one-head">
        <div>
          <h1 className="one-name">
            Alessandro <span>Potenza</span>
          </h1>
          <p className="one-role">{glue(ROLE.join(" "))}</p>
          <p className="one-job">{JOB}</p>
          <ul role="list" className="one-contact">
            {[email.href, siteUrl, ...rest.map((c) => c.href)].map((href) => (
              <li key={href}>
                <a href={href} className="link print:no-underline">
                  {written(href)}
                </a>
              </li>
            ))}
          </ul>
          <Print />
        </div>
        <figure className="one-map">
          <Province />
          <figcaption>
            Green: where a solar plant may go in the province of Viterbo. <By day="Darker" night="Lighter" />, more land. From pvsite.
          </figcaption>
        </figure>
      </header>

      <div className="one-works">
        {GROUPS.map((g, i) => (
          <section key={g.id} className="one-group">
            <h2>{g.label}</h2>
            {i === 0 && (
              <p className="one-key" aria-hidden="true">
                <By day="Black" night="White" />: a tool used in that work
              </p>
            )}
            <ul role="list">
              {g.entries.map(({ work, lead }) => (
                <Row key={work.id} work={work} lead={lead} client={i === 0} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="one-foot">
        <section>
          <h2>{STUDY.label}</h2>
          {DEGREES.map((d) => (
            <p key={d.id}>
              <Link href={d.href} prefetch={false} className="font-semibold hover:text-out">
                {glue(d.title)}
              </Link>{" "}
              <span>{d.meta}</span>
            </p>
          ))}
        </section>
        <section>
          <h2>{PRIZES.label}</h2>
          {achievements.map((a) => (
            <p key={a.id}>
              <b>{a.title}</b> <span>{`${a.organization}, ${a.date}`}</span>
            </p>
          ))}
        </section>
        <section>
          <h2>{TOOLS.label}</h2>
          {LISTS.map(([area, names]) => (
            <p key={area}>
              <b>{area}</b> <span>{names.join(", ")}</span>
            </p>
          ))}
        </section>
      </div>
    </article>
  )
}
