import { By } from "@/components/figures/by"
import { CASES, percent, wilson } from "./cases"
import { Shapes, type Cell, type Shape } from "@/components/figures/shapes"
import run from "@/data/figures/trials.json"

const failed = (s: string) => s.split("0").length - 1
/** the seven tests of the recorded run of agentrial, the one that fails most often first */
const TESTS = [...run.cases].sort((a, b) => failed(b.passed) - failed(a.passed))

/** 7 tests of 20 trials, a row for each test, in the order they were run. */
function trials(): Shape {
  const at = (result: string) => TESTS.flatMap((c, i) => [...c.passed].flatMap((r, n): Cell[] => (r === result ? [[n, i, 1, 1]] : [])))
  return {
    box: [20, 7],
    gap: 2,
    layers: [
      { tone: "out", cells: at("1") },
      { tone: "ink", cells: at("0") },
    ],
  }
}

/**
 * The recorded run after `n` trials: a square for each trial, and at the right what they say of the true rate, on a scale of its
 * own from 0 to 100. The test that fails most is the first.
 */
export function Tests({ n }: { n: number }) {
  return (
    <div className="tests tests-tall narrow text-note">
      <ul role="list" className="tests-rows">
        {TESTS.map((c) => {
          const k = c.passed.slice(0, n).split("1").length - 1
          const [lo, hi] = wilson(k, n)
          return (
            <li key={c.name}>
              <span className="tests-name leading-tight">{CASES[c.name] ?? c.name}</span>
              <span className="tests-trials" aria-hidden="true">
                {[...c.passed].map((r, i) => (
                  <span key={i} className={`transition-colors ${i >= n ? "bg-field" : r === "1" ? "bg-out" : "bg-ink"}`} />
                ))}
              </span>
              <span className="tests-rate" aria-hidden="true">
                <span className="absolute inset-y-0 bg-out-4 transition-[left,width]" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
                <span className="absolute inset-y-0 w-[2px] -translate-x-full bg-ink transition-[left]" style={{ left: `${(k / n) * 100}%` }} />
              </span>
              <span className="tests-said leading-tight">
                <b className="font-semibold">
                  {percent(lo)} to {percent(hi)}%{" "}
                </b>
                <span className="text-mute">
                  {k} of {n}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      <div className="tests-scale text-data text-mute" aria-hidden="true">
        <span>0</span>
        <span>100%</span>
      </div>
    </div>
  )
}

/** What each colour stands for, in a sentence. */
export const Meaning = () => (
  <p className="narrow text-data text-mute">
    One square is one trial, <By day="black" night="white" /> if it failed. At the right, the 95 percent interval of the true rate, and in it a <By day="black" night="white" /> line at the rate so far.
  </p>
)

/** What a count of passes says of the true rate, in two lines at any count. */
export function Rate({ passed, of }: { passed: number; of: number }) {
  const [lo, hi] = wilson(passed, of)
  return (
    <p className="mt-4 text-lead leading-tight" aria-live="polite" aria-atomic="true">
      <span className="block font-semibold">
        {passed} of {of} passed
      </span>
      <span className="mt-1 block">
        95 percent interval of the true rate:{" "}
        <span className="whitespace-nowrap">
          {percent(lo)} to {percent(hi)} percent
        </span>
      </span>
    </p>
  )
}

/** The recorded run from further away: a row for each test, a square for each trial. */
export function Runs() {
  const shape = trials()
  const [cols, rows] = shape.box
  const passed = TESTS.reduce((n, c) => n + c.passed.split("1").length - 1, 0)
  return (
    <div className="narrow">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-work font-semibold">
          {passed} of {cols * rows}
        </span>
        <span className="text-note">trials of one agent pass</span>
      </p>
      <div className="mt-2" role="img" aria-label={`Seven tests of 20 trials each. ${TESTS.map((c) => `${CASES[c.name] ?? c.name}: ${c.passed.split("1").length - 1} pass`).join(". ")}.`}>
        <Shapes shape={shape} />
      </div>
      <p className="mt-2 text-data text-mute">
        A row is one test, repeated 20 times. <By day="Black" night="White" /> is a trial that failed: six of the eight are on 247 x 18. The note written with the run says that the model wrote 4,446, which the test did not accept.
      </p>
    </div>
  )
}
