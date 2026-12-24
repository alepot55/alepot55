import { Bars } from "@/components/figures/bars"

const BEFORE = 76.3
const AFTER = 20.6

/** The benchmark of the pass on an RTX 4070 with Triton 3.9.0, median: the README of triton-perlane-retire. */
export function Pass() {
  return (
    <Bars
      label="Time of the pass's benchmark kernel, without its launch"
      top={BEFORE}
      bars={[
        { name: "Triton", value: BEFORE, text: `${BEFORE} microseconds` },
        { name: "Triton with the pass", value: AFTER, text: `${AFTER} microseconds`, tone: "bg-out" },
      ]}
    >
      The benchmark kernel of the pass, timed alone on an RTX 4070.
    </Bars>
  )
}
