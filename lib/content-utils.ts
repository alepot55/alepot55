import fs from "fs"
import path from "path"

// the folder is plural and the route is not
const DIR = { projects: "projects", experience: "experiences", education: "education" } as const

export type Kind = keyof typeof DIR

const file = (kind: Kind, id: string) => path.join(process.cwd(), "content", DIR[kind], `${id}.md`)

/** a work gets a page of its own when it has a write-up */
export function hasContent(kind: Kind, id: string): boolean {
  return fs.existsSync(file(kind, id))
}

export function readContent(kind: Kind, id: string): string {
  return fs.readFileSync(file(kind, id), "utf8")
}
