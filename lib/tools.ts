import { skills } from "@/data/skills"
import { GROUPS } from "@/lib/works"

/** the works that name their tools, in the order of the site */
export const USERS = GROUPS.flatMap((g) => g.entries.flatMap(({ work: { id, label, href, summary, tools } }) => (tools ? [{ id, label, href, summary, tools, client: g.id === "experience" }] : [])))
const uses = (tool: string) => USERS.filter((w) => w.tools.includes(tool)).length

/** the tools of more than one work, those of the works for clients first, and the most used first in each work */
export const SHARED = [...new Set(USERS.flatMap((w) => [...w.tools].sort((a, b) => uses(b) - uses(a))))].filter((t) => uses(t) > 1)
/** what only one work for a client uses, and the skills that are in no list above */
export const ONLY = USERS.filter((w) => w.client).map((w) => ({ label: w.label, tools: w.tools.filter((t) => uses(t) === 1) }))
export const OTHER = Object.values(skills)
  .flat()
  .filter((s) => !SHARED.includes(s) && !ONLY.some((o) => o.tools.includes(s)))
/** of these, what one work uses, and what none does */
export const ONCE = OTHER.filter(uses)
export const COURSES = OTHER.filter((s) => !uses(s))
