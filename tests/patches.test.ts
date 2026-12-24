import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import upstream from "@/data/figures/upstream.json"
import { months } from "@/lib/patches"

/**
 * What scripts/figures/upstream.py makes of an answer of GitHub. tests/answers/patches.json is a real one of 24 December 2026, cut to nine
 * pull requests: LLVM 216851, Triton 11324 and PyTorch 198010 and 198325 had landed, and 198010 without the label "Merged".
 */
const SAVED = readFileSync("tests/answers/patches.json", "utf8")
type Answer = { pulls: Page; commits: Page }
type Page = { total_count: number; incomplete_results: boolean; items: any[] }

/** the script runs on the saved answer, and then on one that is changed */
function run(change: (a: Answer, pull: (n: number) => any) => void) {
  const folder = mkdtempSync(join(tmpdir(), "patches-"))
  const file = (name: string) => join(folder, name)
  const ask = (a: Answer) => {
    writeFileSync(file("pulls"), JSON.stringify([a.pulls]))
    writeFileSync(file("commits"), JSON.stringify([a.commits]))
    return spawnSync("python3", ["scripts/figures/upstream.py", file("pulls"), file("commits"), folder], { encoding: "utf8" })
  }
  const written = () => readFileSync(file("upstream.json"), "utf8") + readFileSync(file("landed.json"), "utf8")
  writeFileSync(file("upstream.json"), "[]")
  const start = ask(JSON.parse(SAVED))
  assert.equal(start.status, 0, start.stderr)
  const before = written()
  const answer: Answer = JSON.parse(SAVED)
  change(answer, (n) => answer.pulls.items.find((p) => p.number === n))
  const { status, stdout, stderr } = ask(answer)
  const landed: number[] = JSON.parse(readFileSync(file("landed.json"), "utf8")).map((p: { n: number }) => p.n)
  return { status, said: stdout.trim(), why: stderr, same: written() === before, landed }
}

const LANDED = [216851, 11324, 198010, 198325]

/** the bot of PyTorch lands a patch: the commit, and seconds later the pull request is closed */
function land(a: Answer, pull: any, day: string) {
  Object.assign(pull, { state: "closed", closed_at: `${day}T10:00:07Z` })
  a.commits.items.push({ url: `commit of ${day}`, commit: { message: `${pull.title} (#${pull.number})`, committer: { date: `${day}T10:00:00.000Z` } } })
  a.commits.total_count++
}

test("the same answer changes nothing and says nothing", () => {
  const r = run(() => {})
  assert.deepEqual([r.status, r.said, r.same, r.landed], [0, "", true, LANDED])
})

test("a patch lands in LLVM and one in PyTorch", () => {
  const r = run((a, pull) => {
    Object.assign(pull(216605), { state: "closed", closed_at: "2026-12-28T09:00:00Z", pull_request: { merged_at: "2026-12-28T09:00:00Z" } })
    land(a, pull(210957), "2026-12-29")
  })
  assert.deepEqual([r.status, r.said, r.landed], [0, "2 patches landed: LLVM 216605, PyTorch 210957", [...LANDED, 216605, 210957]])
})

test("a patch to sparsify counts, and stays out of the calendar of the three compilers", () => {
  const r = run((_, pull) => Object.assign(pull(141), { state: "closed", closed_at: "2026-12-28T09:00:00Z", pull_request: { merged_at: "2026-12-28T09:00:00Z" } }))
  assert.deepEqual([r.status, r.said, r.landed], [0, "1 patch landed: sparsify 141", LANDED])
})

test("PyTorch takes a patch back, and lands it again", () => {
  const revert = (pull: any) => Object.assign(pull, { state: "open", closed_at: null, labels: [{ name: "Merged" }, { name: "Reverted" }] })
  const back = run((_, pull) => revert(pull(198325)))
  assert.deepEqual([back.status, back.said, back.landed], [0, "1 patch open again: PyTorch 198325", LANDED.filter((n) => n !== 198325)])
  const again = run((a, pull) => land(a, revert(pull(198325)), "2026-12-30"))
  assert.deepEqual([again.status, again.landed], [0, LANDED])
  const closed = run((_, pull) => Object.assign(revert(pull(198325)), { state: "closed", closed_at: "2026-12-30T10:00:00Z" }))
  assert.deepEqual([closed.status, closed.said], [0, "1 patch closed without landing: PyTorch 198325"])
})

const WRONG: [what: string, why: RegExp, change: Parameters<typeof run>[0]][] = [
  ["GitHub says that the answer is not complete", /a part of the pull requests/, (a) => (a.pulls.incomplete_results = true)],
  ["a page is missing", /a part of the pull requests: 8 of 9/, (a) => a.pulls.items.pop()],
  ["the commits are not complete", /a part of the commits/, (a) => a.commits.items.pop()],
  ["a pull request is gone", /LLVM 216851 was in the last answer/, (a) => ((a.pulls.items = a.pulls.items.filter((p) => p.number !== 216851)), a.pulls.total_count--)],
  ["a landed patch is only closed, and nobody reverted it", /LLVM 216851 had landed, now it is closed/, (_, pull) => (pull(216851).pull_request.merged_at = null)],
  ["the commit of a landed patch is gone", /PyTorch 198325 has the label Merged but no commit/, (a) => ((a.commits.items = a.commits.items.filter((c) => !c.commit.message.includes("198325"))), a.commits.total_count--)],
  ["thirty are new in one week", /30 pull requests are new/, (a) => {
    a.pulls.items.push(...Array.from({ length: 30 }, (_, i) => ({ ...a.pulls.items[0], url: `new ${i}`, number: i })))
    a.pulls.total_count += 30
  }],
]

for (const [what, why, change] of WRONG)
  test(`it stops and writes nothing: ${what}`, () => {
    const r = run(change)
    assert.notEqual(r.status, 0)
    assert.match(r.why, why)
    assert.ok(r.same && !r.said)
  })

/** How the write-up says that a patch ended. When one of these changes the text is wrong, and only a person can write it again. */
const SAID: [state: string, where: string, ...numbers: number[]][] = [
  ["landed", "the bugs fixed in LLVM", 216851, 217392, 216854],
  ["landed", "the two patches to Triton", 11324, 10766],
  ["landed", "the wrong answers of torch.compile", 198010, 198325, 198549, 198622, 198598, 198601],
  ["closed", "why three patches did not land", 11323, 10785, 10774],
]

test("the write-up says of a patch what GitHub says", () => {
  const wrong = SAID.flatMap(([state, where, ...numbers]) =>
    numbers.map((n) => upstream.find((p) => p.n === n)!).filter((p) => p.state !== state).map((p) => `${p.repo} ${p.n} is ${p.state}: write again "${where}" in app/projects/upstream-compilers/text.md, then SAID in tests/patches.test.ts`),
  )
  assert.deepEqual(wrong, [])
})

test("an axis goes past the end of a year, and its names never touch", () => {
  const named = (to: string) => months("2026-06-28", to).filter((m) => m.named).map((m) => m.name.slice(0, 3)).join(" ")
  assert.equal(named("2026-12-24"), "Jul Aug Sep Oct Nov Dec")
  assert.equal(named("2027-01-05"), "Jul Aug Sep Oct Nov Dec")
  assert.equal(named("2027-02-20"), "Jul Aug Sep Oct Nov Dec Jan Feb")
  assert.equal(named("2027-08-30"), "Jul Sep Nov Jan Mar May Jul")
})
