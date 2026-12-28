import assert from "node:assert/strict"
import { globSync, readFileSync } from "node:fs"
import { test } from "node:test"
import ts from "typescript"
import { achievements } from "@/data/achievements"
import { GROUPS, WORKS } from "@/lib/works"

/**
 * The part of .claude/rules/site-writing.md a program can check. A failure names the text and the rule.
 */
const text = (href: string) => readFileSync(`app${href}text.md`, "utf8")
const count = (s: string) => s.split(/\s+/).filter(Boolean).length
/** the words a reader sees: the rules and pipes of a table, the marks of a heading and the names of the figures are not words */
const seen = (markdown: string) => markdown.replace(/^::.*$/gm, " ").replace(/[|#]|-{3,}/g, " ")

/** every piece of prose, with where it is */
const prose: [where: string, said: string][] = [
  ...WORKS.flatMap((w): [string, string][] => [
    [`${w.id} title`, w.title],
    [`${w.id} summary`, w.summary],
    [`${w.id} brief`, w.brief ?? ""],
    [`${w.id} description`, w.description],
    [`${w.id} text`, text(w.href)],
  ]),
  ...achievements.map((a): [string, string] => [a.id, a.description]),
]

const words = (list: string) => new RegExp(`\\b(?:${list.replace(/\s*,\s*/g, "|")})\\b`, "gi")

/** the owner in the first person, or as a "he" */
const PERSON = /(?<![\w/-])(?:(?<!A\.)I|[Mm](?:y|e|ine|yself)|[Ww]e|[Uu]s|[Oo]ur(?:s|selves)?|[Hh]e|[Hh]is|[Hh]im(?:self)?)(?![\w/-])/g

const BANNED: [rule: string, pattern: RegExp][] = [
  ["the first person: a noun for what goes on, a verb in the past for what is done, or the system as the subject", PERSON],
  ["an adjective that promotes", words("promising, powerful, robust, seamless, cutting-edge, state-of-the-art, comprehensive, critical, actually, genuinely, truly, simply, significantly, substantially, dramatically, considerably, essential")],
  ["a quantity with no number", words("a fraction of, several, many, a good deal, a lot of")],
  ["a hidden verb", words("performs?, conducts?, carr(?:y|ies) out, makes? use of, gives? rise to, has the effect of, serves? to, is responsible for")],
  ["a clause that grades the argument", /, rather than [^.]*\.|, not a [^.]*\.|which is exactly [^.]*\.|and that is the point|, and that matters|is what makes .* defensible|which is the strongest evidence/gi],
  ["a sentence about the sentence before", /This is what makes|That is precisely why|This unifies|The insight (?:it )?is|This answers|What comes out the other side|That last line matters/g],
  ["not X, but Y", /\bis not [^.,]{3,40}, it is\b|\bnot [^.,]{3,40}, but\b/gi],
  ["words of the template of new-work", /\bat most \d+ words|What the section shows|The same with one more detail/g],
  ["a dash, an emoji, or a letter the fonts do not have", /[^\n\u0020-\u00ff]/g],
]

for (const [rule, pattern] of BANNED)
  test(`no text has ${rule}`, () => {
    const found = prose.flatMap(([where, said]) => [...said.matchAll(pattern)].map((m) => `${where}: ...${said.slice(Math.max(0, m.index - 40), m.index + 50).replace(/\n/g, " ")}...`))
    assert.deepEqual(found, [])
  })

/** what a file says to a reader: the strings and the text of a component, the words of the pictures in the script of the profile, a whole README */
function says(file: string): string[] {
  const source = readFileSync(file, "utf8")
  if (file.endsWith(".md")) return [source]
  if (file.endsWith(".py")) return (source.match(/"(?:[^"\\\n]|\\.)*"/g) ?? []).map((s) => s.replace(/\{[^}]*\}/g, " "))
  const said: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) said.push(node.text)
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS))
  return said
}

test("no component and no file of the GitHub profile speaks in the first person", () => {
  const files = [...globSync("{app,components,lib,data}/**/*.{ts,tsx}"), "scripts/profile/build.py", "scripts/profile/words.md", "README.md"]
  const found = files.flatMap((file) => says(file).flatMap((s) => [...s.matchAll(PERSON)].map((m) => `${file}: ...${s.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, " ")}...`)))
  assert.deepEqual(found, [])
})

/** a summary the owner approved word for word, longer than the others */
const AS_APPROVED = ["independent-work"]

test("a summary is one line: 13 words, 70 characters", () => {
  const long = WORKS.filter((w) => !AS_APPROVED.includes(w.id) && (count(w.summary) > 13 || w.summary.length > 70))
  assert.deepEqual(long.map((w) => w.summary), [])
})

test("the words beside a figure of the home page are at most 58", () => {
  const long = GROUPS.flatMap((g) => g.entries).map((e) => e.work.brief ?? e.work.description).filter((b) => count(b) > 58)
  assert.deepEqual(long, [])
})

test("a write-up is at most 500 words", () => {
  const long = WORKS.map((w) => `${w.id}: ${count(seen(text(w.href)))}`).filter((l) => Number(l.split(": ")[1]) > 500)
  assert.deepEqual(long, [])
})

test("a heading has 3 to 10 words", () => {
  const headings = WORKS.flatMap((w) => [...text(w.href).matchAll(/^## (.+)$/gm)].map((m) => `${w.id}: ${m[1]}`))
  assert.deepEqual(headings.filter((h) => count(h) - 1 > 10 || count(h) - 1 < 3), [])
})

test("a section that promises a measure has a number", () => {
  const empty = WORKS.flatMap((w) =>
    text(w.href)
      .split(/^(?=## )/m)
      .filter((s) => /^## .*(?:result|measure|benchmark|performance)/i.test(s) && !/\d/.test(s.replace(/^## .*/, "")))
      .map((s) => `${w.id}: ${s.split("\n")[0]}`),
  )
  assert.deepEqual(empty, [])
})

test("no paragraph is there twice", () => {
  for (const w of WORKS) {
    const paragraphs = text(w.href).split("\n\n").map((p) => p.toLowerCase().split(/\s+/).join(" ").slice(0, 80)).filter((p) => count(p) > 8)
    assert.deepEqual(paragraphs, [...new Set(paragraphs)], w.id)
  }
})
