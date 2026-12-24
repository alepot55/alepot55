"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { CASES, wilson } from "@/components/figures/cases"
import { Slide } from "@/components/figures/controls"
import { TESTS } from "@/lib/list-figures"

const percent = (v: number) => Math.round(v * 100)

/**
 * The recorded run after `n` trials: a square for each trial, and at the right what they say of the true rate, on a scale of its
 * own from 0 to 100. The test that fails most is the first. `tall` is the figure of its page, which says the interval in numbers.
 */
export function Tests({ n, tall }: { n: number; tall?: boolean }) {
  return (
    <div className={`tests narrow text-note ${tall ? "tests-tall" : ""}`}>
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
                {tall && (
                  <b className="font-semibold">
                    {percent(lo)} to {percent(hi)}%{" "}
                  </b>
                )}
                <span className={tall ? "text-mute" : ""}>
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

/** The recorded run whole, and as it was after any number of trials. */
export function Trials() {
  const [n, setN] = useState(20)
  return (
    <div>
      <Tests n={n} />
      <div className="control mt-3">
        <Slide label="Trials of each test" text={n} min={1} max={20} value={n} onChange={setN} />
        <Meaning />
      </div>
    </div>
  )
}
