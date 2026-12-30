/**
 * The site as text, for who reads it with a program: a file of Markdown for each page, next to the pages in out/. `npm run build` runs it.
 *
 *   /projects/<id>.md   a work: its facts, its write-up, and each figure in the words a screen reader says
 *   /index.md           who, every work in a paragraph, degrees, prizes, tools. The same is /llms.txt
 *   /llms-full.txt      all of it in one file
 *
 * Nothing is written here that a page does not say: the words come from the files the pages read, and the figures from the pages.
 * vercel.json gives these files to who asks an address of a page for text/markdown.
 */
import { readFile, writeFile } from "node:fs/promises"
import { achievements } from "@/data/achievements"
import { skills } from "@/data/skills"
import { CONTACT, JOB, ROLE } from "@/lib/contact"
import { inWords } from "@/lib/in-words"
import { IN_WORDS } from "@/lib/patches"
import { siteUrl } from "@/lib/site"
import { textOf } from "@/lib/text"
import { DEGREES, GROUPS, PRIZES, STUDY, TOOLS, WORKS } from "@/lib/works"

const OUT = "out"
const NAME = "Alessandro Potenza"
const role = ROLE.join(" ")
const page = (work) => siteUrl + work.href
const list = (links) => links.map((l) => `[${l.label}](${l.href})`).join(", ")
/** a path inside the site, from a text that is read outside it */
const whole = (markdown) => markdown.replace(/\]\(\//g, `](${siteUrl}/`)
const blocks = (...all) => all.filter(Boolean).join("\n\n")

/** what the figures of a piece of a page say, each line a line of a quote */
function figure(html) {
  const lines = inWords(html)
  return lines.length ? `Figure:\n${lines.map((l) => `> ${l}`).join("  \n")}` : ""
}

/** the page of a work, cut where its write-up is: the opening, then one piece for each `##` */
async function pieces(work) {
  const html = (await readFile(`${OUT}${work.href}index.html`, "utf8")).replace(/<script.*?<\/script>/gs, "")
  const [, opening = ""] = html.match(/<div [^>]*class="opening-figure[^>]*>(.*?)<div class="opening-words/s) ?? []
  if (!opening && html.includes("opening-figure")) throw new Error(`${work.id}: its page has an opening figure, and it is not found`)
  const sections = html.split(/(?=<section )/).slice(1).map((s) => s.slice(0, s.indexOf("</section>")))
  return { opening, sections }
}

async function workText(work) {
  const { opening, sections } = await pieces(work)
  const written = textOf(work).split(/^(?=## )/m).filter((p) => p.trim())
  if (written.length !== sections.length) throw new Error(`${work.id}: ${written.length} sections in text.md, ${sections.length} in its page`)
  const body = written.map((part, i) => {
    const [, figures = ""] = sections[i].match(/<div class="figure">(.*)/s) ?? []
    // another work is on this line in the page, with a picture and no words of its own
    const others = [...part.matchAll(/^::work (\S+)$/gm)].map(([, id]) => WORKS.find((w) => w.id === id)).map((w) => `See also [${w.title}](${page(w)}): ${w.summary}.`)
    const drawn = /^::figure /m.test(part) ? figure(figures) : ""
    return blocks(part.replace(/^::\w+ \S+\n*/gm, "").trim(), drawn, ...others)
  })
  return blocks(
    `# ${work.title}`,
    `${NAME}, ${role}. ${work.meta}. Page: ${page(work)}`,
    `${work.summary}.`,
    work.description,
    work.links?.length && `Links: ${list(work.links)}`,
    work.note && `${work.note}.`,
    work.tools && `Made with ${work.tools.join(", ")}.`,
    figure(opening),
    ...body.map(whole),
  )
}

const entry = (w) => blocks(`### [${w.title}](${page(w)})`, `${w.meta}. ${w.summary}.`, w.brief ?? w.description, w.id === "upstream-compilers" && IN_WORDS, w.links?.length && `Links: ${list(w.links)}`, w.note && `${w.note}.`)

/** the first page */
const index = blocks(
  `# ${NAME}`,
  `> ${role}. ${JOB}`,
  CONTACT.map((c) => `- ${c.label}: ${c.href.replace("mailto:", "")}`).join("\n"),
  `The page of each work is also in Markdown: \`${siteUrl}/projects/pvsite/\` is at \`${siteUrl}/projects/pvsite.md\`. All of them in one file: ${siteUrl}/llms-full.txt`,
  ...GROUPS.flatMap((g) => [`## ${g.label}`, ...g.entries.map((e) => entry(e.work))]),
  `## ${STUDY.label}`,
  ...DEGREES.map(entry),
  `## ${PRIZES.label}`,
  achievements.map((a) => `- **${a.title}**. ${a.organization}, ${a.date}. ${a.description}${a.links ? ` ${list(a.links)}` : ""}`).join("\n"),
  `## ${TOOLS.label}`,
  Object.entries(skills).map(([area, names]) => `- ${area}: ${names.join(", ")}`).join("\n"),
)

const texts = await Promise.all(WORKS.map(workText))
const files = {
  "/index.md": index,
  "/llms.txt": index,
  "/llms-full.txt": [index, ...texts].join("\n\n---\n\n"),
  ...Object.fromEntries(WORKS.map((w, i) => [`${w.href.slice(0, -1)}.md`, texts[i]])),
}
await Promise.all(Object.entries(files).map(([file, text]) => writeFile(OUT + file, `${text}\n`)))
console.log(`${Object.keys(files).length} files of text, ${Math.round(files["/llms-full.txt"].length / 1000)} KB all together`)
