import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { Contact } from "@/components/contact"
import { By } from "@/components/figures/by"
import { Shapes } from "@/components/figures/shapes"
import { Province } from "@/components/figures/province"
import { Zones } from "@/components/figures/zones"
import { Stage } from "@/components/stage"
import landed from "@/data/figures/landed.json"
import zones from "@/data/figures/zones.json"
import { glue, LAZY, base } from "@/lib/site"
import { landed as patches, scene, trials } from "@/lib/list-figures"
import { GROUPS, detailHref } from "@/lib/works"

interface Line {
  id: string
  /** what the system does, in words anyone reads. The names are in the text below. */
  line: string
  /** whose it is, and what the figure behind it shows */
  text: string
  /** the figure for paper, and for a browser without scripts */
  still: ReactNode
}

const LINES: Line[] = [
  {
    id: "pvsite",
    line: "Where a solar plant may go",
    text: "I built pvsite for a renewable energy developer. A green square is 600 metres wide and holds land the law leaves: 45,728 of the 677,534 parcels in the province of Viterbo.",
    still: <Province />,
  },
  {
    id: "energy-forecast",
    line: "Power prices, 96\u00a0hours ahead",
    text: "Energy Forecast IT, built for a renewable energy developer. Green is the error it removes one hour ahead, the easiest test, against last week's price.",
    still: <Zones />,
  },
  {
    id: "agentrial",
    line: "AI agents, tested more than once",
    text: "agentrial, on PyPI. Seven tests of one agent, 20 trials each: one square is one trial, and black is a failure.",
    still: <Shapes shape={trials(false)} />,
  },
  {
    id: "perivallon-thesis",
    line: "Landfills found from a satellite",
    text: "My master's thesis. The black square is the smallest area a classifier could point at, 38 metres wide. The green one is a typical heap of waste.",
    still: <Shapes shape={scene()} />,
  },
  {
    id: "upstream-compilers",
    line: `${landed.length} compiler patches landed`,
    text: "In LLVM, Triton and PyTorch, seven in each. One square is one patch.",
    still: <Shapes shape={patches(false)} />,
  },
  {
    id: "slam-gaussian-splatting",
    line: "Rooms rebuilt from a video",
    text: "SplatSLAM, my bachelor's thesis. The room is seen from a place where the camera never was.",
    still: <img src={`${base}/media/splatslam.webp`} width={1400} height={792} alt="" {...LAZY} />,
  },
]

/** The other things a reader checks first. */
const FACTS = [
  { label: "Work", text: "BCG X, for enterprise clients, since April 2026", href: "#experience" },
  { label: "Paper", text: "IEEE HPEC 2026, as the only author", href: "#gpufsm" },
  { label: "Degree", text: "MSc, Politecnico di Milano, 110/110", href: "#education" },
]

function Facts({ className }: { className: string }) {
  return (
    <dl className={`narrow text-note ${className}`}>
      {FACTS.map((f) => (
        <div key={f.label} className="fact">
          <dt>{f.label}</dt>
          <dd>
            <a href={f.href} className="block py-2.5 hover:text-out lg:py-1.5">
              {f.text}
            </a>
          </dd>
        </div>
      ))}
      <div className="fact lg:hidden">
        <dt>Contact</dt>
        <dd>
          <Contact className="gap-x-5" />
        </dd>
      </div>
    </dl>
  )
}

const hrefs = new Map(GROUPS.flatMap((g) => g.entries).map((e) => [e.id, detailHref(e)]))
const percent = (rmae: number) => `${Math.round((1 - rmae) * 100)}%`

/** where the name of each zone goes, in percent of the map */
const ZONE: Record<string, [number, number]> = { NORD: [62, 22], CNOR: [63, 33.5], CSUD: [21, 47], SUD: [71, 43.5], CALA: [53, 74], SICI: [77.5, 94], SARD: [4, 80.5] }

/** the names on the figures, each on its strip of paper as every other word here */
function Slots() {
  return (
    <>
      <div data-slot="pvsite" className="slot">
        <div className="first absolute inset-0">
          <Province />
          <span className="reader" />
        </div>
        <span className="tag -translate-x-1/2 -translate-y-1/2 text-center text-mute [background:none]" style={{ left: "44.9%", top: "33.8%" }}>
          Lake
          <br />
          Bolsena
        </span>
      </div>
      <div data-slot="energy-forecast" className="slot">
        {zones.zones.map((z) => (
          <span key={z.id} className="tag" style={{ left: `calc(${ZONE[z.id][0]}% * var(--fit, 1))`, top: `calc(${ZONE[z.id][1]}% * var(--fit, 1))` }}>
            {z.name} <b>{percent(z.rmae)}</b>
          </span>
        ))}
      </div>
      <div data-slot="perivallon-thesis" className="slot" />
      <div data-slot="slam-gaussian-splatting" className="slot" />
      <div data-slot="agentrial" className="slot" />
      <div data-slot="upstream-compilers" className="slot">
        {["LLVM", "Triton", "PyTorch"].map((repo, i) => (
          <span key={repo} className="tag repo" style={{ "--i": i } as CSSProperties}>
            {repo}
          </span>
        ))}
      </div>
    </>
  )
}

function Lines({ from, to }: { from: number; to: number }) {
  return (
    <ul role="list" className="lines">
      {LINES.slice(from, to).map((l, i) => (
        <li key={l.id} data-line={l.id} data-work={hrefs.get(l.id)} data-on={from + i === 0 ? "" : undefined}>
          <h2 className="line-title">
            <Link href={hrefs.get(l.id)!} data-part="title" prefetch={false}>
              <span className="strip">
                <span>{glue(l.line)}</span>
              </span>
            </Link>
          </h2>
          <p className="line-text">
            <span className="strip">
              <span>{glue(l.text).split(/\b(black)\b/).map((t, k) => (t === "black" ? <By key={k} day="black" night="white" /> : t))}</span>
            </span>
          </p>
          <div className="still" aria-hidden="true">
            {l.still}
          </div>
        </li>
      ))}
    </ul>
  )
}

/**
 * The first screen: who, and then the works, a line each, in the largest type of the site. The line in
 * focus has its figure behind it, and the words cut the figure. On a phone the scroll moves the focus,
 * on a wide screen, where the whole list is in view, so do the pointer and the keyboard.
 */
export function Hero() {
  return (
    <section className="list" aria-label="Works">
      <Stage>
        <Slots />
      </Stage>
      <div className="over">
        <header className="lg:grid lg:grid-cols-12 lg:gap-x-10">
          <h1 id="name" className="lg:col-span-7">
            <span className="strip text-page lg:text-section">
              <span>Alessandro Potenza</span>
            </span>
            <span className="sr-only">, </span>
            <span className="role narrow block font-normal">
              <span className="strip">
                <span>Forward Deployed AI Engineer, BCG&nbsp;X, Milan</span>
              </span>
            </span>
          </h1>
          <Facts className="hidden justify-self-end lg:col-span-5 lg:block" />
        </header>
        <Lines from={0} to={3} />
        <Facts className="facts lg:hidden" />
        <Lines from={3} to={LINES.length} />
      </div>
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.list{height:auto!important}.stage{display:none}.over{position:static!important;height:auto!important}.list .still{display:block}.list .line-text{position:static;visibility:visible}.list .line-title,.list .line-text{color:inherit}.lines>li{padding-bottom:3rem!important}</style>" }} />
    </section>
  )
}
