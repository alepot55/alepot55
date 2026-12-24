import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { test } from "node:test"
import { GROUPS, INDEX, PRIZES, STUDY, TOOLS, WORKS } from "@/lib/works"

const KINDS = ["projects", "experience", "education"]
const folders = KINDS.flatMap((kind) => readdirSync(`app/${kind}`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `/${kind}/${d.name}/`))

test("every folder of a work is in the list of the site, once, and the other way round", () => {
  assert.deepEqual(WORKS.map((w) => w.href).sort(), [...folders].sort())
})

test("a work has its facts, its page and its write-up", () => {
  for (const w of WORKS) for (const file of ["facts.ts", "page.tsx", "text.md"]) assert.ok(existsSync(`app${w.href}${file}`), `app${w.href}${file} is missing`)
})

test("two works do not share an id, which is an anchor of the home page", () => {
  const ids = [...WORKS.map((w) => w.id), ...GROUPS.map((g) => g.id), STUDY.id, PRIZES.id, TOOLS.id]
  assert.deepEqual(ids, [...new Set(ids)])
})

test("the addresses that are out in the world still answer", () => {
  const given = readFileSync("tests/addresses.txt", "utf8").split("\n").filter((l) => l && !l.startsWith("#"))
  const anchors = ["#index", ...[...GROUPS, STUDY, PRIZES, TOOLS].map((s) => `#${s.id}`), ...WORKS.map((w) => `#${w.id}`)].map((a) => `/${a}`)
  const now = new Set(["/", ...["one-page", "play"].filter((p) => existsSync(`app/${p}/page.tsx`)).map((p) => `/${p}/`), ...WORKS.map((w) => w.href), ...anchors])
  assert.deepEqual(given.filter((a) => !now.has(a)), [])
})

test("in a section the works that take a row come first", () => {
  for (const g of GROUPS) {
    const leads = g.entries.map((e) => Boolean(e.lead))
    assert.deepEqual(leads, [...leads].sort((a, b) => Number(b) - Number(a)), g.label)
  }
})

test("the bar gets names and addresses and nothing else, because they travel with every page", () => {
  for (const g of INDEX) for (const e of g.entries) assert.deepEqual(Object.keys(e), ["id", "label", "href"])
})

test("a link opens something on the web, over https", () => {
  for (const w of WORKS) for (const l of w.links ?? []) assert.match(l.href, /^https:\/\//, `${w.id}: ${l.label}`)
})
