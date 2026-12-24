import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import atlas from "@/data/figures/atlas.json"
import genres from "@/data/figures/genres.json"
import landed from "@/data/figures/landed.json"
import trials from "@/data/figures/trials.json"
import upstream from "@/data/figures/upstream.json"
import { tileLanes } from "@/app/projects/gpufsm/figures/lanes"
import { commas } from "@/lib/site"
import { workOf } from "@/lib/works"

/** The numbers that a text says and a file of data/figures/ knows: when the data is refreshed, a text left behind fails here. */
const said = (id: string) => {
  const w = workOf(id)
  return [w.title, w.summary, w.brief, w.description, readFileSync(`app${w.href}text.md`, "utf8")].join("\n")
}
const says = (id: string, words: string) => assert.ok(said(id).includes(words), `app/projects/${id} does not say "${words}"`)
const many = (state: string, repo?: string) => upstream.filter((p) => p.state === state && (!repo || p.repo === repo)).length

test("the patches: landed and open", () => {
  says("upstream-compilers", `${many("landed")} patches have landed and ${many("open")} are open`)
  assert.equal(landed.length, many("landed"))
})

test("the patches of each project, on the GitHub profile", () => {
  const [each, ...others] = ["LLVM", "Triton", "PyTorch"].map((r) => many("landed", r))
  assert.deepEqual(others, [each, each], "they are not the same number any more: write them one by one in ALT of scripts/profile/build.py")
  assert.ok(readFileSync("README.md", "utf8").includes(`${each} each in LLVM, Triton and PyTorch`))
})

test("the tile of the automata page has 32 lanes", () => assert.equal(tileLanes.length, 32))

test("agentrial: what 3 trials and 20 trials say", () => {
  const run = trials.cases.map((c) => c.passed)
  assert.ok(run.every((r) => r.length === 20))
  const worst = run.toSorted((a, b) => a.split("0").length - b.split("0").length).at(-1)!
  assert.equal(worst.slice(0, 3), "111")
  assert.equal(worst.split("0").length - 1, 6)
  says("agentrial", "247 x 18 has failed six times")
})

test("atlas-mm: how long each program holds 5 units or fewer", () => {
  const near = (steps: number[][]) => {
    const inside = steps.reduce((sum, [from, held], i) => sum + (Math.abs(held) <= 5 ? (steps[i + 1]?.[0] ?? atlas.steps) - from : 0), 0)
    return Math.round((inside / atlas.steps) * 100)
  }
  says("atlas-mm", `within 5 units for ${near(atlas.as_)} percent of the run, PPO for ${near(atlas.ppo)}`)
})

test("the genres: right answers over all the clips", () => {
  const all = genres.rows.flat().reduce((a, b) => a + b, 0)
  const right = genres.rows.reduce((sum, row, i) => sum + row[i], 0)
  says("music-genre-classification", `${(right / all * 100).toFixed(1)} percent of ${commas(all)} clips`)
  says("music-genre-classification", `only ${genres.rows[genres.labels.indexOf("rock")][genres.labels.indexOf("rock")]} of the 200 rock clips`)
})
