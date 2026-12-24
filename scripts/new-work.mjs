/**
 * Start a work: its folder, its line in the order of the site, its figure on the home page.
 *
 *   npm run new-work -- my-parser "My parser" --in models
 *   npm run new-work -- some-company "Some company" --kind experience --in experience
 *
 * --kind is the first part of the address (projects, experience, education), --in the section of the home page.
 * What it writes compiles: a figure that draws an empty frame, and the words to fill. `npm run check` fails until they are filled.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"

const args = process.argv.slice(2)
const option = (name, otherwise) => {
  const at = args.indexOf(`--${name}`)
  return at < 0 ? otherwise : args.splice(at, 2)[1]
}
const kind = option("kind", "projects")
const section = option("in", "models")
const [id, label] = args
const stop = (why) => {
  console.error(why)
  process.exit(1)
}
if (!id || !label) stop('usage: npm run new-work -- <id> "<name>" [--kind projects] [--in models]')
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) stop(`"${id}" goes in the address, for good: small letters, digits and hyphens`)
if (!["projects", "experience", "education"].includes(kind)) stop(`--kind is projects, experience or education, not "${kind}"`)
const folder = `app/${kind}/${id}`
if (existsSync(folder)) stop(`${folder} is there already`)

const name = id.replace(/-(.)/g, (_, c) => c.toUpperCase()).replace(/^\d/, "n$&")
const Name = name[0].toUpperCase() + name.slice(1)

// the two lists it goes in, before anything is written
const works = await readFile("lib/works.ts", "utf8")
const figures = await readFile("components/home/figures.tsx", "utf8")
const from = works.indexOf(`    id: "${section}",`)
const end = works.indexOf("\n    ],", from)
if (from < 0 || end < 0) stop(`no section "${section}" in lib/works.ts: there are ${[...works.matchAll(/^    id: "(.+)",/gm)].map((m) => m[1]).join(", ")}`)

const files = {
  "facts.ts": `import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "${kind}",
  id: "${id}",
  label: "${label}",
  title: "${label}",
  meta: "",
  summary: "What it does, in at most 13 words",
  brief: "What it does and on what it works, beside the figure on the home page, in at most 58 words.",
  description: "The same with one more detail, at the top of its own page.",
}

export default facts
`,
  "page.tsx": `import { WorkPage, metadataOf } from "@/components/work/work-page"
import facts from "./facts"
import { ${Name} } from "./figures/${id}"

export const metadata = metadataOf(facts)

export default function Page() {
  return <WorkPage of={facts} opening={<${Name} />} />
}
`,
  "text.md": `## What the section shows, in plain words

At most 90 words and three sentences. A line \`::figure name\` under the heading puts a figure beside the section: its name goes in
\`figures\` in page.tsx.
`,
  [`figures/${id}.tsx`]: `/** What the figure shows. Its numbers come from data/figures/${id}.json, and the script that wrote the file. */
export function ${Name}() {
  return (
    <svg viewBox="0 0 640 360" className="block h-auto w-full" role="img" aria-label="What the figure shows">
      <rect x="0.5" y="0.5" width="639" height="359" className="fill-none stroke-rule" />
    </svg>
  )
}
`,
}
await mkdir(`${folder}/figures`, { recursive: true })
for (const [file, text] of Object.entries(files)) await writeFile(`${folder}/${file}`, text)

const line = `import ${name} from "@/${folder}/facts"\n`
const types = 'import type { Facts, Work } from "@/lib/types"'
await writeFile("lib/works.ts", `${works.slice(0, end)}\n      { of: ${name} },${works.slice(end)}`.replace(types, line + types))
const registry = "\n/** The figure of each work on the home page"
await writeFile(
  "components/home/figures.tsx",
  figures.replace(registry, `import { ${Name} } from "@/${folder}/figures/${id}"\n${registry}`).replace(/\n}\n$/, `\n  "${id}": <${Name} />,\n}\n`),
)
console.log(`${folder}/ is written. Its place in the order is in lib/works.ts.`)
