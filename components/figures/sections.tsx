import type { ReactNode } from "react"
import { Automaton } from "@/components/figures/automaton"
import { Alone, Datasets, Networks } from "@/components/figures/bars"
import { After, FiveRuns, Fix, Found, Hours, Kernel, Steps } from "@/components/figures/bug"
import { Teams } from "@/components/figures/counts"
import { Compare } from "@/components/figures/compare"
import { EarlyExit } from "@/components/figures/early-exit"
import { Errors } from "@/components/figures/errors"
import { Fold } from "@/components/figures/fold"
import { Forward } from "@/components/figures/forward"
import { Recall } from "@/components/figures/grids"
import { Profit } from "@/components/figures/held"
import { InPlace } from "@/components/figures/in-place"
import { Interval } from "@/components/figures/interval"
import { Latency } from "@/components/figures/latency"
import { Inventory } from "@/components/figures/inventory"
import { Launches } from "@/components/figures/launches"
import { Quotes } from "@/components/figures/market"
import { OrderBook } from "@/components/figures/order-book"
import { Parcel } from "@/components/figures/parcel"
import { Passes } from "@/components/figures/passes"
import { Assistant, Barriers, Compiled, Known, Predictions, Provinces, Settled, Solver } from "@/components/figures/predictions"
import { Prototype } from "@/components/figures/prototype"
import { Quadrants } from "@/components/figures/quadrants"
import { Races } from "@/components/figures/races"
import { Refcount } from "@/components/figures/refcount"
import { Benchmarks } from "@/components/figures/relative"
import { Releases } from "@/components/figures/releases"
import { Features, Services } from "@/components/figures/services"
import { Answers } from "@/components/figures/session"
import { Sizes } from "@/components/figures/sizes"
import { Splats } from "@/components/figures/splats"
import { Split } from "@/components/figures/split"
import { Stages, Where } from "@/components/figures/stages"
import { Throughput } from "@/components/figures/throughput"
import { Tile } from "@/components/figures/tile"
import { Uniformity } from "@/components/figures/uniformity"
import { Funnel } from "@/components/figures/viterbo"
import { tileLanes } from "@/lib/tile-lanes"

/** What a write-up can show beside a claim, with `::figure name` on a line of its own. */
export const SECTION_FIGURES: Record<string, ReactNode> = {
  aerial: <Recall on="aerial" />,
  after: <After />,
  alone: <Alone />,
  answers: <Answers />,
  assistant: <Assistant />,
  automaton: <Automaton />,
  barriers: <Barriers />,
  benchmarks: <Benchmarks />,
  compare: <Compare />,
  compiled: <Compiled />,
  datasets: <Datasets />,
  "early-exit": <EarlyExit />,
  errors: <Errors />,
  "five-runs": <FiveRuns />,
  features: <Features />,
  fix: <Fix />,
  fold: <Fold />,
  forward: <Forward />,
  found: <Found />,
  funnel: <Funnel />,
  hours: <Hours />,
  "in-place": <InPlace />,
  interval: <Interval />,
  inventory: <Inventory />,
  kernel: <Kernel />,
  known: <Known />,
  latency: <Latency />,
  launches: <Launches />,
  networks: <Networks />,
  "order-book": <OrderBook />,
  parcel: <Parcel />,
  passes: <Passes />,
  predictions: <Predictions />,
  profit: <Profit />,
  prototype: <Prototype />,
  provinces: <Provinces />,
  quadrants: <Quadrants />,
  quotes: <Quotes />,
  races: <Races />,
  recall: <Recall />,
  refcount: <Refcount />,
  releases: <Releases />,
  services: <Services />,
  settled: <Settled />,
  sizes: <Sizes />,
  solver: <Solver />,
  splats: <Splats />,
  split: <Split />,
  stages: <Stages />,
  steps: <Steps />,
  teams: <Teams />,
  throughput: <Throughput />,
  tile: <Tile lanes={tileLanes} />,
  uniformity: <Uniformity />,
  where: <Where />,
}
