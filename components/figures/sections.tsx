import type { ReactNode } from "react"
import { Automaton } from "@/components/figures/automaton"
import { Cells } from "@/components/figures/cells"
import { Teams } from "@/components/figures/counts"
import { EarlyExit } from "@/components/figures/early-exit"
import { Errors } from "@/components/figures/errors"
import { Fleet } from "@/components/figures/fleet"
import { Fold } from "@/components/figures/fold"
import { Forward } from "@/components/figures/forward"
import { Recall } from "@/components/figures/grids"
import { Heard } from "@/components/figures/heard"
import { Held, Profit } from "@/components/figures/held"
import { InPlace } from "@/components/figures/in-place"
import { Interval } from "@/components/figures/interval"
import { Latency } from "@/components/figures/latency"
import { Quotes } from "@/components/figures/market"
import { OrderBook } from "@/components/figures/order-book"
import { Passes } from "@/components/figures/passes"
import { PastEnd } from "@/components/figures/past-end"
import { Barriers, Compiled, Predictions, Solver } from "@/components/figures/predictions"
import { Prototype } from "@/components/figures/prototype"
import { Quadrants } from "@/components/figures/quadrants"
import { Races } from "@/components/figures/races"
import { Refcount } from "@/components/figures/refcount"
import { Benchmarks } from "@/components/figures/relative"
import { Releases } from "@/components/figures/releases"
import { Runs } from "@/components/figures/runs"
import { Sizes } from "@/components/figures/sizes"
import { Splats } from "@/components/figures/splats"
import { Split } from "@/components/figures/split"
import { Throughput } from "@/components/figures/throughput"
import { Tile } from "@/components/figures/tile"
import { Uniformity } from "@/components/figures/uniformity"
import { Funnel } from "@/components/figures/viterbo"
import { tileLanes } from "@/lib/tile-lanes"

/** What a write-up can show beside a claim, with `::figure name` on a line of its own. */
export const SECTION_FIGURES: Record<string, ReactNode> = {
  automaton: <Automaton />,
  barriers: <Barriers />,
  benchmarks: <Benchmarks />,
  cells: <Cells />,
  compiled: <Compiled />,
  "early-exit": <EarlyExit />,
  errors: <Errors />,
  fleet: <Fleet />,
  fold: <Fold />,
  forward: <Forward />,
  funnel: <Funnel />,
  heard: <Heard />,
  held: <Held />,
  "in-place": <InPlace />,
  interval: <Interval />,
  latency: <Latency />,
  "order-book": <OrderBook />,
  passes: <Passes />,
  "past-end": <PastEnd />,
  predictions: <Predictions />,
  profit: <Profit />,
  prototype: <Prototype />,
  quadrants: <Quadrants />,
  quotes: <Quotes />,
  races: <Races />,
  recall: <Recall />,
  refcount: <Refcount />,
  releases: <Releases />,
  runs: <Runs />,
  sizes: <Sizes />,
  solver: <Solver />,
  splats: <Splats />,
  split: <Split />,
  teams: <Teams />,
  throughput: <Throughput />,
  tile: <Tile lanes={tileLanes} />,
  uniformity: <Uniformity />,
}
