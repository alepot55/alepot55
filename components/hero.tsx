import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { Contact } from "@/components/contact"
import { CASES } from "@/components/figures/cases"
import { Shapes } from "@/components/figures/shapes"
import { FILE, Province } from "@/components/figures/province"
import { Zones } from "@/components/figures/zones"
import { Stage } from "@/components/stage"
import patches from "@/data/figures/landed.json"
import zones from "@/data/figures/zones.json"
import { glue, LAZY, base } from "@/lib/site"
import { landed, REPOS, scene, SCENE, TESTS, trials } from "@/lib/list-figures"
import { GROUPS, detailHref } from "@/lib/works"

interface Plate {
  id: string
  /** what the system does, in words anyone reads: in the index, and over the figure */
  line: string
  /** whose it is, in the index */
  kind: string
  /** its name and whose it is, over the figure */
  whose: string
  /** what each colour stands for */
  key: [swatch: ReactNode, text: ReactNode][]
  /** what the figure shows */
  shows: string
  /** the figure for paper, and for a browser without scripts */
  still: ReactNode
}

const Swatch = ({ tones }: { tones: string[] }) => (
  <span className="swatch" aria-hidden="true">
    {tones.map((t) => (
      <span key={t} className={t} />
    ))}
  </span>
)

const PLATES: Plate[] = [
  {
    id: "pvsite",
    line: "Where a solar plant may go",
    kind: "independent, for a client",
    whose: "pvsite, independent work for a renewable energy developer",
    key: [
      [<Swatch tones={["bg-out-1", "bg-out-2", "bg-out", "bg-out-4"]} />, <>usable land<i>, less to more</i></>],
      [<Swatch tones={["bg-field"]} />, <><i>the rest of </i>Viterbo province</>],
    ],
    shows: "The law leaves 45,728 of 677,534 parcels. One square is 600\u00a0metres.",
    still: <Province />,
  },
  {
    id: "energy-forecast",
    line: "Power prices in Italy's 7\u00a0zones",
    kind: "independent, for a client",
    whose: "Energy Forecast IT, independent work for a renewable energy developer",
    key: [
      [<Swatch tones={["bg-out"]} />, "error the forecast removes"],
      [<Swatch tones={["bg-line"]} />, "error that is left"],
    ],
    shows: "It forecasts 96 hours, every day. This is the first hour, the easiest, against last week's price.",
    still: <Zones />,
  },
  {
    id: "agentrial",
    line: "AI agents, tested more than once",
    kind: "open source",
    whose: "agentrial, open source, on PyPI",
    key: [
      [<Swatch tones={["bg-out"]} />, "a trial that passed"],
      [<Swatch tones={["bg-ink"]} />, "a trial that failed"],
    ],
    shows: "Seven tests of one agent, 20 trials each. 247 x 18 passes five times in a row, then fails six of 15.",
    still: <Shapes shape={trials()} />,
  },
  {
    id: "perivallon-thesis",
    line: "Landfills found from a satellite",
    kind: "master's thesis",
    whose: "My master's thesis, Politecnico di Milano",
    key: [
      [<Swatch tones={["bg-ink"]} />, "the cell a classifier points at"],
      [<Swatch tones={["bg-out"]} />, <>a <i>typical </i>heap of waste</>],
    ],
    shows: "The tenth of the image it marks most now holds 66 percent of the objects, up from 28.",
    still: <Shapes shape={scene()} />,
  },
  {
    id: "upstream-compilers",
    line: `${patches.length} compiler patches landed`,
    kind: "open source",
    whose: "Open source, in LLVM, Triton and PyTorch",
    key: [[<Swatch tones={["bg-out"]} />, "one patch that landed"]],
    shows: "Seven in each. The three turn code into programs for processors and GPUs.",
    still: <Shapes shape={landed()} />,
  },
  {
    id: "slam-gaussian-splatting",
    line: "Rooms rebuilt from a video",
    kind: "bachelor's thesis",
    whose: "SplatSLAM, my bachelor's thesis, Sapienza",
    key: [],
    shows: "Rendered from an ordinary video, as seen from a place where the camera never was.",
    still: <img src={`${base}/media/splatslam.webp`} width={1400} height={792} alt="" {...LAZY} />,
  },
]

/** The other things a reader checks first. */
const FACTS = [
  { label: "Work", text: "BCG X, for enterprise clients, since April 2026", href: "#experience" },
  { label: "Paper", text: "IEEE HPEC 2026, as the only author", href: "#gpufsm" },
  { label: "Degree", text: "MSc, Politecnico di Milano, 110/110", href: "#education" },
]

function Facts() {
  return (
    <dl className="facts narrow">
      {FACTS.map((f) => (
        <div key={f.label} className="fact">
          <dt>{f.label}</dt>
          <dd>
            <a href={f.href}>{glue(f.text)}</a>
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

const hrefs = new Map(GROUPS.flatMap((g) => g.entries).map((e) => [e.id, detailHref(e)!]))
const percent = (rmae: number) => `${Math.round((1 - rmae) * 100)}%`

/** where the name of each zone starts, in percent of the map, or ends for the one that stands west of its zone */
const ZONE: Record<string, [number, number, "end"?]> = { NORD: [62, 22], CNOR: [63, 33.5], CSUD: [46, 47, "end"], SUD: [71, 43.5], CALA: [53, 74], SICI: [77.5, 94], SARD: [4, 80.5] }
/** a place on a figure whose cells are whole pixels, which can be a little smaller than its box */
const on = (x: number, y: number): CSSProperties => ({ left: `calc(${x}% * var(--fit, 1))`, top: `calc(${y}% * var(--fit, 1))` })
const metres = (m: number) => (m / SCENE.side) * 100

/** the names of the rows, each over its own */
function Rows({ names }: { names: string[] }) {
  return names.map((name, i) => (
    <span key={name} className="tag row-name" style={{ "--i": i } as CSSProperties}>
      {name}
    </span>
  ))
}

/** the places of the figures, with the names on them. The first figure is here, before any script */
function Slots() {
  const [x, y] = SCENE.at
  const edge = (Math.floor(y / SCENE.cell) + 1) * SCENE.cell
  return (
    <>
      {/* A black line reads the land once, from west to east, and leaves the green behind it */}
      <div data-slot="pvsite" className="slot first" data-rest="">
        {/* asked for with the page: the line that reads the map must not run over empty paper. A `use` does not take what was asked for as an image */}
        <link rel="preload" as="fetch" crossOrigin="anonymous" href={FILE} fetchPriority="high" />
        <Province />
        <span className="tag bare -translate-x-1/2 -translate-y-1/2 text-center text-mute" style={{ left: "44.9%", top: "33.8%" }}>
          Lake
          <br />
          Bolsena
        </span>
      </div>
      <div data-slot="energy-forecast" className="slot">
        {zones.zones.map((z) => (
          <span key={z.id} data-zone={z.id} className={`tag ${ZONE[z.id][2] ? "-translate-x-full" : ""}`} style={on(ZONE[z.id][0], ZONE[z.id][1])}>
            {z.name} <b>{percent(z.rmae)}</b>
          </span>
        ))}
      </div>
      <div data-slot="agentrial" className="slot">
        <Rows names={TESTS.map((t) => CASES[t.name])} />
      </div>
      <div data-slot="perivallon-thesis" className="slot">
        <span className="tag" style={on(metres(x + SCENE.object) + 0.8, metres(y) + 0.6)}>
          7.5 m
        </span>
        <span className="tag" style={on(metres(Math.floor(x / SCENE.cell) * SCENE.cell), metres(edge) + 0.8)}>
          38 m
        </span>
      </div>
      <div data-slot="upstream-compilers" className="slot">
        <Rows names={REPOS} />
      </div>
      <div data-slot="slam-gaussian-splatting" className="slot" />
    </>
  )
}

/** what a work says of itself: over the figure its name and whose it is, under it the colours and what they show */
function Words({ plate: p, first }: { plate: Plate; first: boolean }) {
  const href = hrefs.get(p.id)!
  return (
    <article data-plate={p.id} data-work={href} data-on={first ? "" : undefined}>
      <header>
        <h2 className="plate-title">
          <Link href={href} data-part="title" prefetch={false}>
            <span className="cut">
              <span>{glue(p.line)}</span>
            </span>
          </Link>
        </h2>
        <p className="plate-whose narrow">
          <span className="cut">
            <span>{p.whose}</span>
          </span>
        </p>
      </header>
      {/* the figure is a way in too, for a hand. The title is the same link, for everybody */}
      <Link href={href} prefetch={false} tabIndex={-1} aria-hidden="true" className="plate-open" />
      <div className="still" aria-hidden="true">
        {p.still}
      </div>
      <div className="plate-foot narrow">
        {p.key.length > 0 && (
          <ul role="list" className="plate-key">
            {p.key.map(([swatch, text], i) => (
              <li key={i}>
                {swatch}
                <span>{text}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="plate-shows">
          {glue(p.shows)}{" "}
          <Link href={href} prefetch={false} className="link plate-more">
            Read more<span className="sr-only">: {p.line}</span>
          </Link>
        </p>
      </div>
    </article>
  )
}

function Play() {
  return (
    <button type="button" data-press="play" className="link narrow">
      <span className="if-playing">Pause</span>
      <span className="if-still">Play</span>
    </button>
  )
}

/**
 * The first screen: at the left who I am, at the right a plate as in an atlas, with one work at a time. The surname goes
 * into the plate, and the row of the index that is on the plate opens its frame. On a phone the plate comes under my name,
 * and a finger turns it.
 */
export function Hero() {
  return (
    <section className="hero" aria-label="Alessandro Potenza, and six of his works">
      <div className="person">
        <h1 id="name">
          <span data-row className="name-first">
            Alessandro
          </span>{" "}
          <span className="name-last">
            <span className="cut">
              <span>Potenza</span>
            </span>
          </span>
          <span className="sr-only">, </span>
          <span className="role narrow">
            <span>Forward Deployed</span> <span>AI Engineer,</span> <span>BCG&nbsp;X, Milan</span>
          </span>
        </h1>
        <p className="job narrow">I work with enterprise clients on generative AI, from the first conversation until the system is in use.</p>
      </div>
      <Facts />
      <nav className="index narrow" aria-label="Six works">
        <div className="index-head">
          <h2>Six works</h2>
          <Play />
        </div>
        <ol role="list">
          {PLATES.map((p, i) => (
            <li key={p.id}>
              <Link href={hrefs.get(p.id)!} prefetch={false} aria-current={i === 0 ? "true" : undefined}>
                <span className="index-line">{glue(p.line)}</span>
                <span className="index-kind">
                  <span className="sr-only">, </span>
                  {p.kind}
                </span>
                <span className="run" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <div className="plate">
        <Stage>
          <Slots />
        </Stage>
        {PLATES.map((p, i) => (
          <Words key={p.id} plate={p} first={i === 0} />
        ))}
        <div className="ticks">
          {PLATES.map((p, i) => (
            <button key={p.id} type="button" aria-pressed={i === 0} aria-label={p.line}>
              <span className="run" aria-hidden="true" />
            </button>
          ))}
          <Play />
        </div>
      </div>
      {/* without scripts there is no plate to turn: the six stand one under the other */}
      <noscript dangerouslySetInnerHTML={{ __html: "<style>.hero{height:auto!important}.stage,.ticks,[data-press=play]{display:none!important}.index{align-self:start!important;margin-top:1rem}.plate{display:block!important}.plate>article{display:block!important;visibility:visible!important;opacity:1!important;margin-bottom:3rem}.plate>article a{pointer-events:auto!important}.plate>article>.still{display:block!important;max-width:36rem}</style>" }} />
    </section>
  )
}
