import { By } from "@/components/figures/by"
import { Fragment, type CSSProperties, type ReactNode } from "react"
import { Key } from "@/components/figures/controls"
import programs from "@/data/figures/shift-programs.json"
import { commas } from "@/lib/site"

/* The figures of the write-up of PyTorch issue 197829, in its order. */

/** One line of code as text, a mark in black (`[text]`) and a mark in green (`{text}`). */
type Line = (string | [string] | { fix: string })[]

/** Real code, with what matters marked. A long line goes on under itself, a little further in. */
function Code({ lines, tone = () => "", bleed, third }: { lines: Line[]; tone?: (i: number) => string; bleed?: boolean; third?: boolean }) {
  // three side by side keep the small type and margins until there is room for a whole line
  const [box, row] = third
    ? ["xl:py-4 xl:text-data xl:leading-[1.75]", "xl:pl-12 xl:pr-5"]
    : ["sm:py-4 sm:text-data sm:leading-[1.75]", "sm:pl-12 sm:pr-5"]
  return (
    <pre className={`${bleed ? "bleed" : ""} bg-field py-3 font-mono text-[0.75rem] leading-[1.75] ${box}`}>
      {lines.map((line, i) => (
        <span key={i} className={`block whitespace-pre-wrap break-words pl-10 pr-3 -indent-7 ${row} ${tone(i)}`}>
          {line.map((part, k) =>
            typeof part === "string" ? (
              <Fragment key={k}>{part}</Fragment>
            ) : Array.isArray(part) ? (
              <mark key={k} className="bg-ink px-1 py-0.5 text-paper">
                {part[0]}
              </mark>
            ) : (
              <mark key={k} className="bg-out px-1 py-0.5 text-paper">
                {part.fix}
              </mark>
            ),
          )}
          {line.length === 0 && " "}
        </span>
      ))}
    </pre>
  )
}

/** values that differ from Python's in five runs of each kind, from the issue */
const RUNS = [
  { on: "GPU, 3 x 16 x 16 numbers", of: 768, wrong: [0, 0, 0, 0, 0] },
  { on: "GPU, 1,024 x 2,048 numbers", of: 2_097_152, wrong: [0, 39_968, 45_984, 11_328, 26_496] },
  { on: "CPU, 3 x 16 x 16 numbers", of: 768, wrong: [256, 256, 256, 256, 256] },
  { on: "CPU, 1,024 x 2,048 numbers", of: 2_097_152, wrong: [2_070_528, 2_070_528, 2_070_528, 2_070_528, 2_070_528] },
]

/** Twenty runs of the compiled program, the share that came out wrong in black. */
export function FiveRuns() {
  return (
    <div>
      <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
        {RUNS.map((r) => (
          <div key={r.on}>
            <p className="narrow mb-2 text-note font-semibold">{r.on}</p>
            <ol className="space-y-[3px]">
              {r.wrong.map((n, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="sr-only">Run {i + 1}, wrong: </span>
                  <span className="h-5 min-w-0 flex-1 bg-out" aria-hidden="true">
                    <span className="grow-x block h-full bg-ink" style={{ width: `${(100 * n) / r.of}%` }} />
                  </span>
                  <span className="narrow w-16 text-right text-note tabular-nums leading-none">{commas(n)}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="narrow mt-4 text-note text-mute">Five runs of each, on an RTX 4070 and on a CPU. <By day="Black" night="White" />, and the number beside it, is how much of the tensor is wrong.</p>
    </div>
  )
}

/**
 * The family of generated programs the line was found in: 18 statements, at eight shapes and with four
 * endings, less the ones plain PyTorch refuses. Both counts come from a run under ttsem 0.2.1 with torch
 * 2.14.0, on a CPU. On the RTX 4070 the same 28 were wrong.
 */
export function Found() {
  return (
    <div>
      <ol className="space-y-2.5 sm:space-y-[5px]">
        {programs.map((p) => (
          <li key={p.line} className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[25.5rem_1fr]">
            <code className={`font-mono text-[0.75rem] leading-snug sm:whitespace-nowrap sm:text-data ${p.races ? "font-medium" : "text-mute"}`}>{p.line}</code>
            <span className="grid grid-cols-[repeat(32,minmax(0,1fr))] gap-[2px]" role="img" aria-label={`${p.programs} programs, ${p.races} wrong`}>
              {Array.from({ length: p.programs }, (_, i) => (
                <span key={i} className={`aspect-square ${i < p.races ? "bg-ink" : "bg-out"}`} />
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p className="narrow mt-4 text-note text-mute">One square is one program. The four green ones in the row that fails have tensors of two rows, where nothing is read after it is written. The generator is not published. The script in the issue reproduces the fault.</p>
    </div>
  )
}

/** The kernel of the issue, for a tensor of 3 x 16 x 16, and the numbers it reads and writes. */
export function Kernel() {
  return (
    <div>
      <Code
        bleed
        lines={[
          ["@triton.jit"],
          ["def triton_poi_fused_slice_0(in_ptr0, out_ptr0, ...):"],
          ["  ..."],
          ["  tmp0 = tl.load(", ["in_ptr0 + (x0)"], ", xmask)"],
          ["  tl.store(", ["out_ptr0 + (256 + x0)"], ", tmp0, xmask)"],
          [],
          ["triton_poi_fused_slice_0.run(", ["arg0_1, arg0_1"], ", ...)"],
        ]}
      />
      <div className="narrow mt-6 grid grid-cols-[3.5rem_1fr] gap-y-[3px] text-note" role="img" aria-label="The kernel reads numbers 0 to 511 and writes numbers 256 to 767 of the same tensor. Numbers 256 to 511 are in both.">
        <span />
        <span className="mb-1 grid grid-cols-3 text-data text-mute">
          {[0, 1, 2].map((r) => (
            <span key={r}>Row {r}</span>
          ))}
        </span>
        {(["Reads", "Writes"] as const).map((name, k) => (
          <Fragment key={name}>
            <span className="self-center">{name}</span>
            <span className="grid h-9 grid-cols-3 bg-field sm:h-11">
              {[0, 1, 2].map((r) => (
                <span key={r} className={r === 1 ? "bg-ink" : r === 2 * k ? "bg-rest" : ""} />
              ))}
            </span>
          </Fragment>
        ))}
      </div>
      <Key
        className="mt-4"
        items={[
          ["bg-ink", "256 numbers read and written by the same launch"],
          ["bg-rest", "only read, or only written"],
        ]}
      />
    </div>
  )
}

/**
 * The graph of the line before and after the two passes, printed by torch 2.14.0 on a CPU. Unused slices,
 * dimension 0 and the end of a slice are left out. A graph was also run as it is, by plain PyTorch.
 */
const STEPS: { name: ReactNode; lines: Line[]; memory: string[]; verdict: string; right: boolean }[] = [
  {
    name: "The line, as a graph",
    lines: [["a = slice(x, 0, -1)"], ["b = clone(a)"], ["c = copy(slice(x, 1), b)"], ["d = slice_scatter(x, c, 1)"], ["copy_(x, d)"]],
    memory: ["x", "b", "c", "d"],
    verdict: "Plain PyTorch runs this graph, and it is right.",
    right: true,
  },
  {
    name: (
      <>
        After <code className="ml-0.5 font-mono text-data">remove_noop_ops</code>
      </>
    ),
    lines: [["a = slice(x, 0, -1)"], ["d = slice_scatter(x, a, 1)"], ["copy_(x, d)"]],
    memory: ["x", "d"],
    verdict: "Plain PyTorch runs this graph, and it is right.",
    right: true,
  },
  {
    name: (
      <>
        After <code className="ml-0.5 font-mono text-data">reinplace</code>
      </>
    ),
    lines: [["a = slice(x, 0, -1)"], ["copy_(", ["slice(x, 1)"], ", ", ["a"], ")"]],
    memory: ["x"],
    verdict: 'Plain PyTorch refuses to run it: "Please clone() the tensor before performing the operation."',
    right: false,
  },
]

/** What two passes of the compiler leave of the line. */
export function Steps() {
  return (
    <div>
      <ol className="grid gap-x-6 gap-y-9 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={i} className="md:row-span-4 md:grid md:grid-rows-subgrid md:gap-y-0">
            <p className="narrow text-note font-semibold">{s.name}</p>
            <div className="mt-2 bg-field">
              <Code third lines={s.lines} />
            </div>
            <div className="mt-[3px] grid grid-cols-4 gap-[3px] font-mono text-data" role="img" aria-label={`Tensors in memory: ${s.memory.join(", ")}.`}>
              {s.memory.map((t) => (
                <span key={t} className={`flex h-12 items-center justify-center text-paper ${s.right ? "bg-out" : "bg-ink"}`}>
                  {t}
                </span>
              ))}
            </div>
            <p className="narrow mt-2 text-note">{s.verdict}</p>
          </li>
        ))}
      </ol>
      <p className="narrow mt-5 text-note text-mute">The graphs that torch 2.14.0 prints, with shorter names. One block is one tensor in memory. In the last one both marked names are parts of x.</p>
    </div>
  )
}

/** the 13 ways of writing the line listed in the issue: wrong before the patch, from the pull request */
const SPELLINGS = [
  { on: "GPU", wrong: 10 },
  { on: "CPU", wrong: 9 },
]

/** The lines of torch/_inductor/fx_passes/reinplace.py that changed, and what they changed. */
export function Fix() {
  return (
    <div>
      <p className="mb-2 font-mono text-[0.75rem] text-mute sm:text-data">reinplace.py, in should_reinplace_scatter</p>
      <Code
        bleed
        tone={(i) => (i === 0 ? "border-l-4 border-ink" : "border-l-4 border-out")}
        lines={[
          ["- inp, ", ["_src"], ", _view_ops = node.args"],
          ["+ inp, ", { fix: "src" }, ", _view_ops = node.args"],
          ["+ if isinstance(inp, torch.fx.Node) and isinstance(src, torch.fx.Node):"],
          ["+     inp_storage = get_node_storage(inp)"],
          ["+     if inp_storage is not None and ", { fix: "inp_storage == get_node_storage(src)" }, ":"],
          ["+         return False"],
        ]}
      />
      <div className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {SPELLINGS.map((s) => (
          <div key={s.on} className="narrow grid grid-cols-[4.5rem_1fr] items-center gap-y-1.5 text-note" role="img" aria-label={`13 ways of writing the line on a ${s.on}: ${s.wrong} wrong before the patch, none after.`}>
            {[s.wrong, 0].map((n, k) => (
              <Fragment key={k}>
                <span>
                  {s.on} <span className="text-mute">{k ? "after" : "before"}</span>
                </span>
                <span className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-[3px]">
                  {Array.from({ length: 13 }, (_, i) => (
                    <span key={i} className={`h-6 ${i < n ? "bg-ink" : "bg-out"}`} />
                  ))}
                </span>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
      <p className="narrow mt-3 text-note text-mute">One block is one of 13 ways of writing the line, <By day="black" night="white" /> if it comes out wrong.</p>
    </div>
  )
}

const at = (iso: string) => (Date.parse(iso) - Date.parse("2026-09-20T18:06:23Z")) / 3_600_000
/** public times of the issue and of the pull request */
const CAUSE = at("2026-09-20T19:06:24Z")
const PATCH = at("2026-09-21T18:42:13Z")
const APPROVED = at("2026-09-21T19:52:39Z")
const MERGED = at("2026-09-22T00:22:07Z")
const hour = (h: number) => `${(100 * h) / MERGED}%`

/** From the report to the merge on one track, each step from where the one before it ended. The long one has its name inside, the others at their end. */
export function Hours() {
  const step = "relative block h-full border-r-[3px] border-paper last:border-0"
  return (
    <ol role="list" className="narrow relative pb-12 pt-12 text-note leading-tight" aria-label="From the report to the merge">
      <li>
        <Step className="left-0 top-[8.75rem] lg:top-[10.75rem]" what="Cause posted" took="1 hour" />
      </li>
      <li>
        <Step className="left-[6%] top-[4.25rem] text-paper" what="Patch opened, with a test" took="23 h 36 min" />
      </li>
      <li>
        <Step className="top-[8.75rem] text-right lg:top-[10.75rem]" style={{ right: `calc(100% - ${hour(APPROVED)})` }} what="Approved by a maintainer" took="1 h 10 min" />
      </li>
      <li>
        <Step className="right-0 top-0 text-right" what="PyTorch's own tests, then merged" took="4 h 29 min" />
      </li>
      <li aria-hidden="true" className="flex h-20 lg:h-28">
        <span className={`${step} bg-ink`} style={{ width: hour(CAUSE) }} />
        <span className={`${step} bg-ink`} style={{ width: hour(PATCH - CAUSE) }} />
        <span className={`${step} bg-ink`} style={{ width: hour(APPROVED - PATCH) }} />
        <span className={`${step} bg-out`} style={{ width: hour(MERGED - APPROVED) }} />
      </li>
    </ol>
  )
}

function Step({ what, took, className, style }: { what: string; took: string; className: string; style?: CSSProperties }) {
  return (
    <p className={`absolute z-[1] ${className}`} style={style}>
      <span className="block font-semibold">{took}</span>
      {what}
    </p>
  )
}

const PULL = "https://github.com/pytorch/pytorch/pull/"
const ISSUE = "https://github.com/pytorch/pytorch/issues/"
const go = (href: string, text: string) => (
  <a href={href} className="link" target="_blank" rel="noopener noreferrer">
    {text}
  </a>
)

/** What the search for the same fault found next, and what became of each. */
const AFTER: { line: string; what: ReactNode }[] = [
  {
    line: "x[i] = x.clone()",
    what: (
      <>
        Same cause, {go(ISSUE + "156786", "reported in 2025")} for CPUs and still open. I showed that GPUs get it wrong too. {go(PULL + "198637", "Another contributor's patch")}, for a related report, added the same check there.
      </>
    ),
  },
  {
    line: "y = x.clone(); op(y, x)",
    what: (
      <>
        Same cause, {go(ISSUE + "198031", "my report")}. My patch was closed, because the maintainers had not agreed on the issue yet. {go(PULL + "198132", "Another contributor's patch")} fixed it on 30 September.
      </>
    ),
  },
  { line: "torch._foreach_add_([x], [x.flip(0)])", what: <>Another cause. My patch {go(PULL + "198549", "landed on 1 October")}.</> },
  { line: "x.index_put_((i,), v); x.add_(x.flip(0))", what: <>Another cause. My patch {go(PULL + "198325", "landed on 29 September")}.</> },
  { line: "x.copy_((x.t() + 1.0).reshape(x.shape))", what: <>Another cause. My patch {go(PULL + "198242", "is open")}.</> },
]

/** Five more lines that read a tensor while they write it. */
export function After() {
  return (
    <ul role="list">
      {AFTER.map((a) => (
        <li key={a.line} className="grid gap-x-8 gap-y-1.5 border-t border-line py-3.5 sm:grid-cols-[21rem_1fr] sm:py-3">
          <code className="font-mono text-data leading-[1.7]">{a.line}</code>
          <span className="text-note">{a.what}</span>
        </li>
      ))}
    </ul>
  )
}
