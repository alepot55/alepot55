import upstream from "@/data/figures/upstream.json"
import asked from "@/data/figures/asked.json"
import { day } from "@/lib/site"

/**
 * The pull requests to other projects, which .github/workflows/patches.yml asks GitHub for every week. So what the site says of
 * them in a number or a date is worked out from here, and never typed in a text.
 */
export type Pull = (typeof upstream)[number]

/** where an axis of them starts, two days before the first was opened */
export const SINCE = "2026-06-28"

/** the day of the last answer with some news in it: what the site says of them is how they stood then */
export const AS_OF = asked.day

const DAY = 86_400_000

/**
 * The months that start between two days, counted in days from the first. `named` are the ones whose name has room on an axis: eight at
 * most, and none at its end.
 */
export function months(from: string, to: string) {
  const [start, end] = [from, to].map((d) => Date.parse(d) / DAY)
  const [y, m, toY, toM] = [from, to].flatMap((d) => d.split("-").slice(0, 2).map(Number))
  const all = Array.from({ length: 12 * (toY - y) + toM - m }, (_, i) => ({
    name: day(new Date(Date.UTC(y, m + i)).toISOString()).slice(2),
    at: Date.UTC(y, m + i) / DAY - start,
    end: Math.min(Date.UTC(y, m + i + 1) / DAY, end) - start,
  }))
  return all.map((month, i) => ({ ...month, named: i % Math.ceil(all.length / 8) === 0 && month.at < 0.93 * (end - start) }))
}

/** in the order of the figure */
export const REPOS = ["LLVM", "Triton", "PyTorch", "sparsify", "FlagGems"]
export const count = (state: string, repo?: string) => upstream.filter((p) => p.state === state && (!repo || p.repo === repo)).length

const landedIn = REPOS.filter((r) => count("landed", r)).map((r) => `${count("landed", r)} in ${r}`)
/** how they stand, for who cannot see the figure */
export const IN_WORDS = `${upstream.length} pull requests to ${REPOS.slice(0, -1).join(", ")} and ${REPOS[REPOS.length - 1]}, as of ${day(AS_OF)} ${AS_OF.slice(0, 4)}: ${count("landed")} landed (${landedIn.join(", ")}), ${count("open")} open, ${count("closed")} closed without landing.`
