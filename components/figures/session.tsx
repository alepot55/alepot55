"use client"

import { useEffect, useRef, useState } from "react"
import { CASES, wilson } from "@/components/figures/cases"
import { Choice, Key, Press, Slide, follow } from "@/components/figures/controls"
import run from "@/data/figures/trials.json"

const TRIALS = 20
const percent = (v: number) => Math.round(v * 100)

/**
 * The recorded run, trial by trial: under the squares that have run, the 95 percent interval they leave for the true rate.
 * It runs again when asked, or the reader moves the number of trials.
 */
export function Session() {
  const [n, setN] = useState(3)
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
      <ul role="list" className="flex flex-1 flex-col gap-3 lg:gap-2">
        {run.cases.map((c) => {
          const k = c.passed.slice(0, n).split("1").length - 1
          const [lo, hi] = wilson(k, n)
          return (
            <li key={c.name} className="narrow grid flex-1 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-note lg:grid-cols-[8rem_1fr_7.5rem] lg:gap-x-5">
              <span className="leading-tight">{CASES[c.name] ?? c.name}</span>
              <span className="text-right leading-tight lg:order-3 lg:text-left">
                <b className="font-semibold lg:text-lead lg:leading-none">
                  {percent(lo)} to {percent(hi)}%
                </b>
                <span className="text-mute max-lg:ml-2 lg:block">
                  {k} of {n} passed
                </span>
              </span>
              <span className="flex flex-col self-stretch max-lg:col-span-2 lg:order-2" aria-hidden="true">
                <span className="grid min-h-6 flex-1 grid-cols-[repeat(20,minmax(0,1fr))] gap-[2px] lg:gap-[3px]">
                  {Array.from(c.passed, (p, i) => (
                    <span key={i} className={`transition-colors ${i >= n ? "bg-field" : p === "1" ? "bg-out" : "bg-ink"}`} />
                  ))}
                </span>
                <span className="relative mt-[3px] block h-2 lg:h-2.5">
                  <span className="absolute inset-y-0 bg-out-4 transition-[left,width]" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      <div className="control mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
        <Press
          onClick={() => {
            if (n >= TRIALS) setN(1)
            setRunning(!running)
          }}
          className="max-sm:order-2"
        >
          {running ? "Stop" : n >= TRIALS ? "Run again" : "Run all 20"}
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
      <Key
        className="mt-2 text-mute"
        items={[
          ["bg-out", "passed"],
          ["bg-ink", "failed"],
          ["bg-out-4", "95 percent interval of the true rate, on the same row from 0 to 100"],
        ]}
      />
    </div>
  )
}

const ANSWERS = Array.from(run.cases.find((c) => c.name === "simple-math")!.passed, (p) => (p === "1" ? "4446" : "4,446"))

/** What the model wrote for 247 x 18 in each trial, and what the test makes of it: as it was, or with the comma allowed. */
export function Answers() {
  const [test, setTest] = useState<"strict" | "fixed">("strict")
  const ok = (a: string) => test === "fixed" || a === "4446"
  const passed = ANSWERS.filter(ok).length
  const [lo, hi] = wilson(passed, ANSWERS.length)
  return (
    <div>
      <ol role="list" aria-label="What the model wrote for 247 x 18 in 20 trials" className="narrow grid grid-cols-5 gap-[3px] sm:grid-cols-10">
        {ANSWERS.map((a, i) => (
          <li key={i} className={`flex aspect-[5/4] items-center justify-center text-note font-semibold sm:aspect-square lg:text-lead ${ok(a) ? "bg-out text-paper" : "bg-ink text-paper"}`}>
            {a}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-lead" aria-live="polite">
        {passed} of {ANSWERS.length} passed: the true rate is between {percent(lo)} and {percent(hi)} percent.
      </p>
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
      <p className="narrow mt-3 text-note text-mute">The number the model wrote for 247 x 18, trial by trial.</p>
    </div>
  )
}
