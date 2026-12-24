"use client"

import { useState } from "react"
import { By } from "@/components/figures/by"
import { Choice, Press, Slide } from "@/components/figures/controls"

const X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const RIGHT = [0, 0, 1, 2, 3, 4, 5, 6, 7, 8]
const BLOCK = 3
// every order three blocks can go in, one for each press
const ORDERS = [
  [0, 2, 1],
  [0, 1, 2],
  [1, 0, 2],
  [2, 1, 0],
  [1, 2, 0],
  [2, 0, 1],
]
const NAMES = ["first", "second", "third"]

/** x[1:] = x[:-1] in one buffer: a block reads its values, all of them, then writes them one place on */
function run(blocks: number[], size: number) {
  const x = [...X]
  for (const b of blocks) {
    const read = x.slice(b * size, (b + 1) * size)
    read.forEach((v, i) => (x[b * size + i + 1] = v))
  }
  return x
}

/** The program of PyTorch issue 197829 without its copy, on ten numbers, as a CPU and as a GPU run it. */
export function InPlace() {
  const [on, setOn] = useState<"cpu" | "gpu">("cpu")
  const [n, setN] = useState(3)
  const [turn, setTurn] = useState(0)
  const cpu = on === "cpu"
  const order = ORDERS[turn % ORDERS.length]
  const x = cpu ? run(X.slice(0, n), 1) : run(order, BLOCK)
  const written = cpu ? n : 9
  const lost = x.filter((v, i) => i <= written && v !== RIGHT[i]).length
  const cell = "flex aspect-square items-center justify-center text-note transition-colors sm:text-work"

  return (
    <div>
      <Choice
        label="Where it runs"
        value={on}
        onChange={setOn}
        options={[
          ["cpu", "CPU, in order"],
          ["gpu", "GPU, three blocks"],
        ]}
      />
      {[
        { name: "With the copy", values: RIGHT, tone: () => "bg-out text-paper" },
        {
          name: "Without it",
          values: x,
          tone: (v: number, i: number) => (i > written ? "bg-field text-mute" : v === RIGHT[i] ? "bg-out text-paper" : "bg-ink text-paper"),
        },
      ].map((row, k) => (
        <div key={row.name} className="narrow mt-5">
          <p className="text-note">{row.name}</p>
          <div className="mt-2 grid grid-cols-10 gap-[3px]">
            {row.values.map((v, i) => (
              <span key={i} className={`${cell} ${row.tone(v, i)}`}>
                {v}
              </span>
            ))}
          </div>
          {k === 1 && (
            <div className={`mt-1.5 grid grid-cols-10 gap-[3px] text-data text-mute ${cpu ? "invisible" : ""}`} aria-hidden="true">
              <span />
              {[0, 1, 2].map((b) => (
                <span key={b} className="col-span-3 border-t border-ink pt-1">
                  {NAMES[order.indexOf(b)]}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="mt-2 flex min-h-[4.75rem] items-end">
        {cpu ? (
          <div className="w-full">
            <Slide label="Numbers written" text={`${n} of 9`} min={0} max={9} value={n} onChange={setN} />
          </div>
        ) : (
          <Press onClick={() => setTurn(turn + 1)}>Run it again</Press>
        )}
      </div>
      <p className="narrow mt-2 min-h-[4.4em] text-note text-mute sm:min-h-[2.9em]" aria-live="polite" aria-atomic="true">
        {cpu ? (
          lost === 0 ? (
            "Nothing is wrong so far: green is right."
          ) : (
            <>
              {lost} of {n} numbers written are wrong, in <By day="black" night="white" />: each one was read after it had been overwritten.
            </>
          )
        ) : lost === 0 ? (
          "No number is wrong this time: every block read before the block at its left wrote."
        ) : (
          `${lost === 1 ? "One number is" : "Two numbers are"} wrong this time, read after the block at the left had written.`
        )}
      </p>
    </div>
  )
}
