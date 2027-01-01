import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import artists from "@/data/figures/artists.json"
import attention from "@/data/figures/attention.json"
import faults from "@/data/figures/faults.json"
import gate from "@/data/figures/gate.json"
import genres from "@/data/figures/genres.json"
import kitchen from "@/data/figures/kitchen.json"
import lanes from "@/data/figures/lanes.json"
import landed from "@/data/figures/landed.json"
import market from "@/data/figures/market.json"
import noise from "@/data/figures/noise.json"
import paths from "@/data/figures/camera-paths.json"
import tracking from "@/data/figures/tracking.json"
import training from "@/data/figures/training.json"
import trials from "@/data/figures/trials.json"
import upstream from "@/data/figures/upstream.json"
import { tileLanes } from "@/app/projects/gpufsm/figures/lanes"
import { MEAN } from "@/app/projects/energy-forecast/figures/numbers"
import { FOUND } from "@/app/projects/perivallon-thesis/figures/numbers"
import { PARCELS } from "@/app/projects/pvsite/figures/numbers"
import { LAND, QUESTIONS, TOOLS, TOWNS } from "@/app/projects/pvsite/figures/questions"
import { commas } from "@/lib/site"
import { textOf } from "@/lib/text"
import { WORKS, workOf } from "@/lib/works"

/** The numbers that a text says and a file of data/figures/ knows: when the data is refreshed, a text left behind fails here. */
const said = (id: string) => {
  const w = workOf(id)
  return [w.title, w.summary, w.brief, w.description, textOf(w)].join("\n")
}
const says = (id: string, words: string) => assert.ok(said(id).includes(words), `app/projects/${id} does not say "${words}"`)
const many = (state: string, repo?: string) => upstream.filter((p) => p.state === state && (!repo || p.repo === repo)).length

// the figure counts them. A count typed in a text would be wrong a week later, when .github/workflows/patches.yml finds a new one
test("the patches: no text has a count of them typed by hand", () => {
  const typed = ["facts.ts", "text.md"].flatMap((f) => readFileSync(`app/projects/upstream-compilers/${f}`, "utf8").match(/\d+ (?:\w+ )?(?:patch|pull request|landed|open\b|are open|closed)\w*/g) ?? [])
  assert.deepEqual(typed, [])
})

test("the patches: how many landed in each compiler, on the first screen and on the GitHub profile", () => {
  const [llvm, triton, pytorch] = ["LLVM", "Triton", "PyTorch"].map((r) => many("landed", r))
  assert.equal(landed.length, llvm + triton + pytorch)
  assert.ok(readFileSync("README.md", "utf8").includes(`${llvm} in LLVM, ${triton} in Triton and ${pytorch} in PyTorch`), "run scripts/profile/build.py")
})

test("what a write-up names in braces has a value", () => {
  for (const w of WORKS) assert.doesNotMatch(textOf(w), /{{|}}/)
})

test("the tile of the automata page has 32 lanes", () => assert.equal(tileLanes.length, 32))

test("the assistant of pvsite: its tools, and the places it knows", () => {
  says("pvsite", `${TOOLS.reduce((sum, t) => sum + t.n, 0)} tools`)
  // a question is played with tools that are there, and what it writes comes last
  for (const { steps, folder } of QUESTIONS) {
    assert.ok(steps.every((s) => s.uses <= TOOLS[s.tool].n))
    assert.equal(steps.findIndex((s) => TOOLS[s.tool].does === "write"), folder ? steps.length - 1 : -1)
  }
  for (const [name, [x, y]] of Object.entries(TOWNS)) assert.ok(LAND.some((c) => c[0] === Math.floor(x) && c[1] === Math.floor(y)), `${name} is not on the map of the province`)
})

test("agentrial: what 3 trials and 20 trials say", () => {
  const run = trials.cases.map((c) => c.passed)
  assert.ok(run.every((r) => r.length === 20))
  const worst = run.toSorted((a, b) => a.split("0").length - b.split("0").length).at(-1)!
  assert.equal(worst.slice(0, 3), "111")
  assert.equal(worst.split("0").length - 1, 6)
  says("agentrial", "247 x 18 has failed six times")
})

test("agentrial: how far a score moves with nothing changed", () => {
  const drops = (trials: "1" | "2") => noise.chance[trials].reduce((sum, c, passes) => sum + (passes / noise.tasks / Number(trials) >= 0.02 ? c : 0), 0) / 1e6
  assert.equal(Math.round(drops("1") * 3), 1)
  says("agentrial", "at least 2 points lower one time in three")
  for (const side of Object.values(noise.chance)) assert.ok(Math.abs(side.reduce((sum, c, i) => sum + (i ? 2 * c : c), 0) / 1e6 - 1) < 1e-4)
})

test("agentrial: how often each gate finds a drop, and the runs it takes", () => {
  const [multi, exchange, same] = gate.rows
  const mean = (i: number) => Math.round((multi.blocked[i] + exchange.blocked[i]) / 2)
  says("agentrial", `about ${mean(1)} times in 100, against ${mean(0)} for`)
  says("agentrial", `after ${Math.round(same.runs[1])} runs instead of ${Math.round(same.runs[0])}`)
})

test("verify-cbl: the wrong lines, and the ones that random tests miss", () => {
  assert.equal(faults.wrong + faults.equal + faults.undecided, faults.changed)
  says("verify-cbl", `miss ${faults.missed} of ${faults.tried} wrong lines`)
  for (const [name, n] of [["both programs", faults.wrong], ["proved", faults.equal], ["Not decided", faults.undecided]]) says("verify-cbl", `${name} | ${n} |`)
  says("verify-cbl", `leaves out ${faults.wrong - faults.tried} wrong lines`)
})

test("Foodwise: no food loses more portions than it had", () => assert.ok(kitchen.foods.every(([, had, left]) => left <= had)))

test("the paths of the camera: a place and a distance for each moment", () => {
  for (const run of [paths.without, paths.with]) {
    assert.equal(run.off.length, paths.at.length)
    assert.equal(run.path.length, paths.truth.length)
    assert.equal(run.path.length, 2 * paths.at.length)
  }
})

test("atlas-mm: the scores, and the profit on the recorded days", () => {
  const { best, formula, always, ppo } = market.scores
  says("atlas-mm", `It scores ${best.toFixed(1)} ticks per hour, a known formula ${formula}`)
  for (const [name, score] of [["Best possible", `+${best.toFixed(1)}`], ["PPO, five trainings", ppo.toFixed(1)], ["Formula of Avellaneda and Stoikov", formula], ["Always an order on both sides", always]]) says("atlas-mm", `| ${name} | ${score} |`)
  assert.equal(market.rebates.find(([rebate]) => rebate === 0.3)?.[1], best)
  assert.ok(market.rebates.every(([rebate, score]) => rebate > 0.2 || score < 0.05))
  // whole days, to a second or so
  const october = market.days.filter((d) => d < "2023-11").length
  const [first, last] = [market.daily[october - 1], market.daily.at(-1)!]
  says("atlas-mm", `it made ${(first / october / 24).toFixed(1)} ticks per hour in October`)
  says("atlas-mm", `it lost ${((first - last) / (market.days.length - october) / 24).toFixed(1)}`)
  says("atlas-mm", `${market.days.length} recorded days`)
})

test("SplatSLAM: how far off the camera is, and the closest of the systems with Gaussians", () => {
  const others = tracking.systems.filter((s) => s.gaussians && s.name !== "SplatSLAM").map((s) => s.error)
  const own = tracking.systems.find((s) => s.name === "SplatSLAM")!.error.toFixed(1)
  says("slam-gaussian-splatting", `${own} centimetres off on average, against ${Math.min(...others).toFixed(1)}`)
  assert.equal(others.length, 6)
  says("slam-gaussian-splatting", `Of six published systems that build a map of Gaussians, the closest is ${Math.min(...others).toFixed(1)} centimetres off`)
})

test("the genres: the same network with songs and artists kept apart, and the best pretrained model", () => {
  const id = "music-genre-classification"
  says(id, `goes from ${artists.song} percent to ${artists.artist}`)
  says(id, `right on ${artists.clip} percent`)
  says(id, `right on ${artists.song} with whole songs kept apart, and on ${artists.artist} with whole artists`)
  says(id, `the ${artists.models[0].right} of ${artists.models[0].name}`)
})

test("the genres: right answers over all the clips", () => {
  const all = genres.rows.flat().reduce((a, b) => a + b, 0)
  const right = genres.rows.reduce((sum, row, i) => sum + row[i], 0)
  says("music-genre-classification", `${(right / all * 100).toFixed(1)} percent of ${commas(all)} clips`)
  says("music-genre-classification", `only ${genres.rows[genres.labels.indexOf("rock")][genres.labels.indexOf("rock")]} of the 200 rock clips`)
})

test("pvsite: the parcels that go in and the ones that are left", () => {
  says("pvsite", commas(PARCELS.all))
  says("pvsite", commas(PARCELS.left))
  assert.match(readFileSync("scripts/profile/build.py", "utf8"), new RegExp(`^READ, LEFT = ${PARCELS.all}, ${PARCELS.left}$`, "m"))
})

test("the thesis: the objects found, before and after", () => {
  const { coarse, fine, teacher } = FOUND
  says("perivallon-thesis", `from ${coarse.before} to ${coarse.after} percent`)
  for (const [name, a, b] of [["Plain classifier", coarse.before, fine.before], ["Map copied by the added layer", coarse.after, fine.after]]) says("perivallon-thesis", `| ${name} | ${a} | ${b} |`)
  says("perivallon-thesis", String(teacher))
})

test("Energy Forecast: the error over the seven zones, and how much smaller it is", () => {
  says("energy-forecast", `${Math.round((1 - MEAN.model / MEAN.day) * 100)} percent smaller`)
  for (const error of Object.values(MEAN)) says("energy-forecast", error.toFixed(1))
})

test("flash-reasoning: one step with 256 branches, and how it compares with FastTree and FlashInfer", () => {
  const { steps, fasttree } = attention
  const most = steps.find((s) => s.branches === 256)!
  says("flash-reasoning", `${most.own} microseconds on an H100, against ${most.fasttree} for FastTree`)
  says("flash-reasoning", `${fasttree.from} to ${fasttree.to} times as fast`)
  assert.equal(fasttree.cases, 18)
  // "with 16 branches or fewer it is as fast or faster", to 5 percent
  for (const s of steps) assert.equal(Math.min(s.alone, s.cascade) <= s.own * 1.05, s.branches <= 16)
})

test("flash-sae: how long each library trains, its error, its memory, and how much faster a step is", () => {
  const { curves, steps, fastest } = training
  const end = (name: keyof typeof curves) => curves[name].at(-1)!
  const [own, other] = [end("flash-sae"), end("dictionary_learning")]
  says("flash-sae", `${Math.round(own[0])} seconds on an A100, against ${Math.round(other[0])}`)
  assert.equal(own[1].toFixed(3), other[1].toFixed(3))
  says("flash-sae", `${end("sparsify")[1].toFixed(3)} against ${own[1].toFixed(3)}, after ${Math.round(end("sparsify")[0])} seconds`)
  says("flash-sae", `${fastest.from} to ${fastest.to} times as fast`)
  assert.equal(fastest.cases, 12)
  const { gb } = steps.at(-1)!
  says("flash-sae", `${gb["flash-sae"]} GB of memory, against ${gb.sparsify} for sparsify`)
})

test("gpufsm: Triton next to CUDA with a text for each thread, and the 8 kernels with the pass", () => {
  const { l4, a100 } = lanes.automata
  assert.ok(l4.paper[0] > 6)
  says("gpufsm", "from over 6 times")
  says("gpufsm", `${l4.lanes[1]} times as long as CUDA, and ${l4.lanes_retire[1]} with the compiler pass`)
  assert.ok(a100.lanes_retire[1] < a100.lanes[1])
  says("gpufsm", `${lanes.worklist[0].toFixed(1)} to ${lanes.worklist[1]} times as long as CUDA`)
  const all = [...lanes.kernels.l4, ...lanes.kernels.a100]
  says("gpufsm", `up to ${Math.max(...all.map((k) => k.faster)).toFixed(1)} times faster`)
  // "most kernels run close to CUDA": all but the sum within 22 percent. "On the A100 the automaton gets slower": nothing else does
  for (const k of all) assert.ok(k.name === "sum" || k.after <= 1.22)
  assert.deepEqual(all.filter((k) => k.faster < 1).map((k) => k.name), ["dfa"])
})
