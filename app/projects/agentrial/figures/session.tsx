"use client"

import { useEffect, useRef, useState } from "react"
import { Choice, Press, Slide, follow } from "@/components/figures/controls"
import { Meaning, Rate, Tests } from "./trials"
import run from "@/data/figures/trials.json"

const TRIALS = 20
/** as many as a hasty reader would run */
const FEW = 3

/** The recorded run whole. A press takes it back to three trials, where 247 x 18 has never failed, and the next one goes on from there. */
export function Session() {
  const [n, setN] = useState(TRIALS)
  const [running, setRunning] = useState(false)
  const figure = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!running) return
    if (n >= TRIALS) return setRunning(false)
    // the clock of the run: a trial every 180 ms
    const next = setTimeout(() => follow(figure.current, () => setN(n + 1)), 180)
    return () => clearTimeout(next)
  }, [running, n])

  return (
    <div ref={figure} className="fill-room">
      <Tests n={n} />
      <div className="control mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
        <Press
          onClick={() => {
            if (running) return setRunning(false)
            if (n === TRIALS) setN(FEW)
            else setRunning(true)
          }}
          className="max-sm:order-2"
        >
          {running ? "Stop" : n === TRIALS ? `Back to ${FEW} trials` : `Go on to ${TRIALS}`}
        </Press>
        <div className="min-w-0 flex-1 max-sm:basis-full">
          <Slide
            label="Trials of each test"
            text={n}
            min={1}
            max={TRIALS}
            value={n}
            onChange={(v) => {
              setRunning(false)
              setN(v)
            }}
          />
        </div>
      </div>
      <div className="mt-2">
        <Meaning />
      </div>
    </div>
  )
}

const ANSWERS = Array.from(run.cases.find((c) => c.name === "simple-math")!.passed, (p) => (p === "1" ? "4446" : "4,446"))

/**
 * The trials of 247 x 18, and what the test makes of them: as it was, or with the comma allowed. The run kept which trials failed
 * and not the answers: the comma is from the note written with it, examples/benchmark/README.md in the repository of agentrial.
 */
export function Answers() {
  const [test, setTest] = useState<"strict" | "fixed">("strict")
  const ok = (a: string) => test === "fixed" || a === "4446"
  return (
    <div>
      <ol role="list" aria-label="The 20 trials of 247 x 18" className="narrow grid grid-cols-5 gap-[3px] sm:grid-cols-10">
        {ANSWERS.map((a, i) => (
          <li key={i} className={`flex aspect-[5/4] items-center justify-center text-note font-semibold sm:aspect-square lg:text-lead ${ok(a) ? "bg-out text-paper" : "bg-ink text-paper"}`}>
            {a}
          </li>
        ))}
      </ol>
      <Rate passed={ANSWERS.filter(ok).length} of={ANSWERS.length} />
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 [&_button]:px-4">
        <p className="narrow text-note text-mute">The test accepts</p>
        <Choice
          label="What the test accepts"
          value={test}
          onChange={setTest}
          options={[
            ["strict", "4446 only"],
            ["fixed", "4,446 too"],
          ]}
        />
      </div>
      <p className="narrow mt-3 text-note text-mute">
        The 20 trials of 247 x 18, in order. The results file has which ones failed. That the model wrote 4,446 in those is from the note written with the run.
      </p>
    </div>
  )
}
