import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { Contact } from "@/components/contact"
import { By } from "@/components/figures/by"
import { Shapes } from "@/components/figures/shapes"
import { FILE, Province } from "@/components/figures/province"
import { Zones } from "@/components/figures/zones"
import { Stage } from "@/components/stage"
import landed from "@/data/figures/landed.json"
import zones from "@/data/figures/zones.json"
import { glue, LAZY, base } from "@/lib/site"
import { landed as patches, scene, trials } from "@/lib/list-figures"
import { GROUPS, detailHref } from "@/lib/works"

interface Line {
  id: string
  /** who it is for, or what it comes from: beside the line on a wide screen, where only one text is in sight */
  kind: string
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
    kind: "independent, for a client",
    line: "Where a solar plant may go",
    text: "pvsite, independent work for a renewable energy developer. A green 600-metre square holds land the law leaves: 45,728 of 677,534 parcels in Viterbo province.",
    still: <Province />,
  },
  {
    id: "energy-forecast",
    kind: "independent, for a client",
    line: "Power prices in Italy's 7\u00a0zones",
    text: "Energy Forecast IT, independent work for a renewable energy developer: 96 hours of prices, every day. Green is the share of error it removes in the first hour, the easiest, against last week's price.",
    still: <Zones />,
  },
  {
    id: "agentrial",
    kind: "open source",
    line: "AI agents, tested more than once",
    text: "agentrial, on PyPI. Seven tests of one agent, 20 trials each: one square is one trial, and black is a failure.",
    still: <Shapes shape={trials(false)} />,
  },
  {
    id: "perivallon-thesis",
    kind: "master's thesis",
    line: "Landfills found from a satellite",
    text: "My master's thesis. The black square is the smallest area a classifier could point at, the green one a typical heap of waste. The tenth of the image it marks most now holds 66 percent of the objects, up from 28.",
    still: <Shapes shape={scene()} />,
  },
  {
    id: "upstream-compilers",
    kind: "open source",
    line: `${landed.length} compiler patches landed`,
    text: "In LLVM, Triton and PyTorch, seven in each. One square is one patch.",
    still: <Shapes shape={patches(false)} />,
  },
  {
    id: "slam-gaussian-splatting",
    kind: "bachelor's thesis",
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
    <dl className={`facts narrow text-note ${className}`}>
      {FACTS.map((f) => (
        <div key={f.label} className="fact">
          <dt>{f.label}</dt>
          <dd>
            <a href={f.href} className="block py-3 [text-wrap:balance] hover:text-out lg:py-1.5">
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

/** the middle of a zone, in parts of the map: its name goes when words cover it */
const inside = ([x, y]: number[]) => {
  const [left, top, right, bottom] = zones.box
  return `${((x - left) / (right - left)).toFixed(3)} ${((y - top) / (bottom - top)).toFixed(3)}`
}
/** where the name of each zone goes, in percent of the map */
const ZONE: Record<string, [number, number]> = { NORD: [62, 22], CNOR: [63, 33.5], CSUD: [21, 47], SUD: [71, 43.5], CALA: [53, 74], SICI: [77.5, 94], SARD: [4, 80.5] }

/**
 * The figure that opens the site is part of the page: it is there before any script, and on a phone it moves with the
 * words, so they never cover it. A black line reads the land once, from west to east, and leaves the green behind it.
 */
function First() {
  return (
    <div data-slot="pvsite" className="slot first" aria-hidden="true">
      {/* asked for with the page: the line that reads the map must not run over empty paper. A `use` does not take what was asked for as an image */}
      <link rel="preload" as="fetch" crossOrigin="anonymous" href={FILE} fetchPriority="high" />
      <Province />
      <span className="tag -translate-x-1/2 -translate-y-1/2 text-center text-mute" style={{ left: "44.9%", top: "33.8%" }}>
        Lake
        <br />
        Bolsena
      </span>
    </div>
  )
}

/** the places of the other figures, with the names on them, each on its strip of paper as every other word here */
function Slots() {
  return (
    <>
      <div data-slot="energy-forecast" className="slot">
        {zones.zones.map((z) => (
          <span key={z.id} data-of={inside(z.at)} className="tag" style={{ left: `calc(${ZONE[z.id][0]}% * var(--fit, 1))`, top: `calc(${ZONE[z.id][1]}% * var(--fit, 1))` }}>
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
            <span className="kind strip">
              <span>
                {/* read aloud and copied, not seen: `sr-only` would put it on a line of its own */}
                <span className="text-[0px]">, </span>
                {l.kind}
              </span>
            </span>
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
          <div className="lg:col-span-7">
            <h1 id="name">
              <span data-row className="block">
                <span className="strip text-page lg:text-section">
                  <span>Alessandro Potenza</span>
                </span>
              </span>
              <span className="sr-only">, </span>
              <span data-row className="role narrow block font-normal">
                <span className="strip">
                  <span>Forward Deployed AI Engineer, BCG&nbsp;X, Milan</span>
                </span>
              </span>
            </h1>
            <p data-row className="role job narrow">
              <span className="strip">
                <span>I work with enterprise clients on generative AI, from the first conversation until the system is in use.</span>
              </span>
            </p>
          </div>
          <Facts className="facts-top justify-self-end lg:col-span-5" />
        </header>
        <First />
        <Lines from={0} to={3} />
        <Facts className="facts-in" />
        <Lines from={3} to={LINES.length} />
      </div>
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.list{height:auto!important}.stage,.first{display:none}.over{position:static!important;height:auto!important}.list .still{display:block}.list .line-text{position:static;opacity:1}.list .line-title,.list .line-text{color:inherit}.lines>li{padding-bottom:3rem!important}</style>" }} />
    </section>
  )
}
