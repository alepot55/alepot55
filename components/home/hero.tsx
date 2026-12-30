import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { Contact } from "@/components/site/contact"
import { Shapes } from "@/components/figures/shapes"
import { FILE, Province } from "@/app/projects/pvsite/figures/province"
import { Zones } from "@/app/projects/energy-forecast/figures/zones"
import { Stage } from "@/components/home/stage"
import { FIRST, ITALY, ROOM, ROOM_FILE } from "@/components/home/flight"
import { MAP, ZONES } from "@/app/projects/energy-forecast/figures/numbers"
import { FOUND } from "@/app/projects/perivallon-thesis/figures/numbers"
import { PARCELS } from "@/app/projects/pvsite/figures/numbers"
import { JOB, ROLE } from "@/lib/contact"
import { commas, glue, LAZY } from "@/lib/site"
import { firstOnPixel } from "@/components/home/pixel"
import { CALENDAR, SHAPES } from "@/components/home/shapes"
import { workOf } from "@/lib/works"

interface Plate {
  id: string
  /** what the system does, in words anyone reads: in the index, and over the figure */
  line: string
  /** its name, or whose it is, and what kind of work: in the index, beside the line */
  name: string
  kind?: string
  /** its short name, where the index is names under the figure */
  short: string
  /** its name and whose it is, over the figure. The second one is for a phone, where this is one row */
  whose: [long: string, short?: string]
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
    name: "pvsite",
    kind: "independent work",
    short: "pvsite",
    whose: ["pvsite, independent work for a renewable energy developer", "pvsite, independent work for a client"],
    key: [
      [<Swatch tones={["bg-out-1", "bg-out-2", "bg-out", "bg-out-4"]} />, <>usable land<i> in each square of 600 m</i></>],
      [<Swatch tones={["bg-field"]} />, <><i>the rest of </i>Viterbo province</>],
    ],
    shows: `In one run ${commas(PARCELS.left)} of ${commas(PARCELS.all)} parcels were left. The client searches them with an AI assistant.`,
    still: <Province />,
  },
  {
    id: "energy-forecast",
    line: "Power prices in Italy's 7\u00a0zones",
    name: "Energy Forecast IT",
    kind: "independent work",
    short: "Energy Forecast IT",
    whose: ["Energy Forecast IT, independent work for a renewable energy developer", "Energy Forecast IT, independent work for a client"],
    key: [
      [<Swatch tones={["bg-out"]} />, <>share of the error removed<i> in each zone</i></>],
      [<Swatch tones={["bg-line"]} />, "what is left"],
    ],
    shows: "It forecasts the next day, hour by hour, before the auction. Green is against the price of the day before.",
    still: <Zones />,
  },
  {
    id: "perivallon-thesis",
    line: "Landfills from a satellite",
    name: "Politecnico di Milano",
    kind: "master's thesis",
    short: "Landfills",
    whose: ["Master's thesis, Politecnico di Milano"],
    key: [
      [<Swatch tones={["bg-ink"]} />, <>found before<i>: one square is 1 percent of the objects</i></>],
      [<Swatch tones={["bg-out"]} />, "found more now"],
    ],
    shows: `The tenth of the image the model marks most holds ${FOUND.coarse.after} percent of the waste objects, up from ${FOUND.coarse.before}.`,
    still: <Shapes shape={SHAPES["perivallon-thesis"]()} className="max-w-[18rem]" />,
  },
  {
    id: "slam-gaussian-splatting",
    line: "Rooms rebuilt from a video",
    name: "SplatSLAM",
    kind: "bachelor's thesis",
    short: "SplatSLAM",
    whose: ["SplatSLAM, bachelor's thesis, Sapienza"],
    key: [],
    shows: "Rendered from an ordinary video, as seen from a place where the camera never was.",
    still: <img src={`${ROOM_FILE}-1280.webp`} width={1280} height={724} alt="" {...LAZY} />,
  },
  {
    id: "upstream-compilers",
    line: "Compiler patches",
    name: "LLVM, Triton, PyTorch",
    short: "Compiler patches",
    whose: ["Open source, in LLVM, Triton and PyTorch"],
    key: [[<Swatch tones={["bg-out"]} />, "one patch, from opened to landed"]],
    shows: "Mostly bug fixes. The three projects turn code into programs for processors and GPUs.",
    still: <Calendar />,
  },
]

/** The other things a reader checks first. */
const FACTS = [
  { label: "Work", text: "BCG X, since April 2026", href: "#experience" },
  { label: "Paper", text: "GPU languages compared, IEEE HPEC 2026", href: "#gpufsm" },
  { label: "Degree", text: "MSc, Politecnico di Milano, 110/110", href: "#education" },
]

function Facts() {
  return (
    <dl className="facts narrow">
      {/* on a wide screen the bar has them */}
      <div className="fact fact-contact lg:hidden">
        <dt>Contact</dt>
        <dd>
          <Contact className="gap-x-5" />
        </dd>
      </div>
      {FACTS.map((f) => (
        <div key={f.label} className="fact">
          <dt>{f.label}</dt>
          <dd>
            <a href={f.href}>{glue(f.text)}</a>
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** the lines that go from the level of a zone to its name: to the margin at the right, or for these two over the sea at the west and between the islands */
const SIDE: Record<string, "west" | "short"> = { CSUD: "west", SARD: "short" }
const [LEFT, TOP, RIGHT, BOTTOM] = MAP
const across = (x: number) => `${(((x - LEFT) / (RIGHT - LEFT)) * 100).toFixed(2)}%`
/** the row of a gauge of a hundred squares that a number of percent ends in: `--row` counts from the top */
const row = (percent: number) => ({ "--row": 10 - Math.ceil(percent / 10) }) as CSSProperties
/** The patches on paper and without scripts, with the names that the plate writes over them. */
function Calendar() {
  return (
    <div className="narrow text-note">
      <p className="relative h-5 text-mute">
        {CALENDAR.months.map((m) => (
          <span key={m.name} className="absolute" style={{ left: `${m.x}%` }}>
            {m.name.slice(0, 3)}
          </span>
        ))}
      </p>
      <div className="relative">
        <Shapes shape={SHAPES["upstream-compilers"]()} />
        {CALENDAR.repos.map((r) => (
          <span key={r.name} className="absolute left-0 pt-px text-[0.6875rem] font-semibold leading-none" style={{ top: `${r.y}%` }}>
            {r.name}
          </span>
        ))}
      </div>
    </div>
  )
}

/** what is written on each figure */
const ON: Record<string, ReactNode> = {
  pvsite: (
    <>
      {/* asked for with the page: the line that reads the map must not run over empty paper. A `use` does not take what was asked for as an image */}
      <link rel="preload" as="fetch" crossOrigin="anonymous" href={FILE} fetchPriority="high" />
      <Province />
      {/* in the middle of a box that starts with the map, and not moved back by half of itself: its letters would go over by half a pixel as a page stops */}
      <span data-over="" className="tag bare pointer-events-none left-0 top-0 grid h-[67.6%] w-[89.8%] place-content-center text-center text-mute">
        <span>
          Lake
          <br />
          Bolsena
        </span>
      </span>
    </>
  ),
  // each name on a line that leaves the zone at the height up to which it is green
  "energy-forecast": ZONES.map((z) => (
    <span key={z.id} data-side={SIDE[z.id]} className="tag bare zone" style={{ "--west": across(z.west), "--east": across(z.east), top: `${(((z.level - TOP) / (BOTTOM - TOP)) * 100).toFixed(2)}%` } as CSSProperties}>
      {z.name} <b>{z.removed}%</b>
    </span>
  )),
  // beside the gauge, each as tall as the row of squares where it ends, and level with it
  "perivallon-thesis": (
    <>
      <span className="tag bare level" style={row(FOUND.coarse.after)}>
        <b>{FOUND.coarse.after}%</b> after
      </span>
      <span className="tag bare level" style={row(FOUND.coarse.before)}>
        <strong>{FOUND.coarse.before}%</strong> before
      </span>
    </>
  ),
  "slam-gaussian-splatting": null,
  "upstream-compilers": (
    <>
      {CALENDAR.months.map((m) => (
        <span key={m.name} data-edge={m.edge || undefined} className="tag bare month" style={{ left: `${m.x}%` }}>
          <span className="if-wide">{m.name}</span>
          <span className="if-narrow">{m.name.slice(0, 3)}</span>
        </span>
      ))}
      {CALENDAR.repos.map((r) => (
        <span key={r.name} className="tag bare repo" style={{ top: `${r.y}%` }}>
          {r.name}
        </span>
      ))}
    </>
  ),
}

// a plate without one of its parts stops the build. The page would be blank, and say nothing
if (PLATES[0].id !== FIRST) throw new Error(`hero.tsx: the first plate is ${PLATES[0].id}, and the figure that is there before any script is ${FIRST}`)
for (const { id } of PLATES) {
  if (!(id in ON)) throw new Error(`hero.tsx: nothing in ON for ${id}`)
  if (!(id in SHAPES) && ![FIRST, ITALY, ROOM].includes(id)) throw new Error(`hero.tsx: no figure for ${id} in shapes.ts, and flight.ts does not know it`)
}

/** The places of the figures. The first figure is here, before any script: a black line reads the land once, from west to east, and leaves the green behind it */
function Slots() {
  return PLATES.map(({ id }) =>
    id === FIRST ? (
      <div key={id} data-slot={id} data-work={workOf(id).href} className="slot first" data-rest="" suppressHydrationWarning>
        {ON[id]}
      </div>
    ) : (
      <div key={id} data-slot={id} className="slot">
        {ON[id]}
      </div>
    ),
  )
}

/** what a work says of itself: over the figure its name and whose it is, under it the colours and what they show */
function Words({ plate: p, first }: { plate: Plate; first: boolean }) {
  const { href } = workOf(p.id)
  return (
    <article data-plate={p.id} data-work={href} data-on={first ? "" : undefined}>
      <header data-over="">
        <h2 className="plate-title">
          <Link href={href} data-part="title" prefetch={false}>
            <span className="cut">
              <span>{glue(p.line)}</span>
            </span>
          </Link>
        </h2>
        <p className="plate-whose narrow">
          <span className="cut">
            {p.whose.map((text, i) => (
              <span key={i} className={p.whose.length > 1 ? (i ? "if-narrow" : "if-wide") : undefined}>
                {text}
              </span>
            ))}
          </span>
        </p>
      </header>
      {/* the figure is a way in too, for a hand. The title is the same link, for everybody */}
      <Link href={href} prefetch={false} tabIndex={-1} aria-hidden="true" className="plate-open" />
      <div className="still" aria-hidden="true">
        {p.still}
      </div>
      <div data-over="" className="plate-foot narrow">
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
 * The first screen: at the left the person, at the right a plate as in an atlas, with one work at a time. The surname goes
 * into the plate, and the row of the index that is on the plate opens its frame. On a phone the plate comes under the name,
 * and a finger turns it.
 */
export function Hero() {
  return (
    <div className="hero-box">
      <section className="hero" aria-label="Alessandro Potenza, and five works">
        <div className="person">
          <h1 id="name" data-over="">
            <span data-row className="name-first">
              Alessandro
            </span>{" "}
            <span className="name-last">Potenza</span>
            <span className="sr-only">, </span>
            <span className="role narrow">
              {ROLE.map((part) => [<span key={part}>{glue(part)}</span>, " "])}
            </span>
          </h1>
          <p className="job narrow">{JOB}</p>
          {/* a tablet has room for it here. A phone has it among the facts, and a wide screen in the bar */}
          <Contact className="person-contact narrow gap-x-5" />
        </div>
        <Facts />
        <nav className="index narrow" aria-label="Five works">
          <div className="index-head">
            <h2>Five works</h2>
            <p>Press a line to open it</p>
            <Play />
          </div>
          <ol role="list">
            {PLATES.map((p, i) => (
              <li key={p.id}>
                <Link href={workOf(p.id).href} prefetch={false} aria-current={i === 0 ? "true" : undefined}>
                  <span className="index-line" data-label={glue(p.line)}>
                    {glue(p.line)}
                  </span>
                  <span className="index-name">
                    <span className="sr-only">: </span>
                    {p.name}
                    {p.kind && <span className="index-kind">, {p.kind}</span>}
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
          <div className="names narrow" role="group" aria-label="Five works">
            <div className="names-head">
              <p aria-hidden="true">Five works</p>
              <Play />
            </div>
            <div className="names-row">
              {PLATES.map((p, i) => (
                <button key={p.id} type="button" aria-pressed={i === 0}>
                  <span className="run" aria-hidden="true" />
                  <span className="names-name" data-label={p.short}>
                    {p.short}
                  </span>
                  <span className="sr-only">: {p.line}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <script dangerouslySetInnerHTML={{ __html: firstOnPixel }} />
    </div>
  )
}
