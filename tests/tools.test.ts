import assert from "node:assert/strict"
import { test } from "node:test"
import { skills } from "@/data/skills"
import { COURSES, ONCE, ONLY, SHARED } from "@/lib/tools"
import { WORKS } from "@/lib/works"

const used = [...new Set(WORKS.flatMap((w) => w.tools ?? []))]
const listed = Object.values(skills).flat()

test("a tool has one name everywhere: not React here and React.js there", () => {
  const bare = (t: string) => t.toLowerCase().replace(/\.?js$|[^a-z0-9+#]/g, "")
  const all = [...new Set([...used, ...listed])]
  assert.deepEqual(all.filter((t) => all.some((o) => o !== t && bare(o) === bare(t))), [])
})

test("the home page has each tool in one place, and every one of data/skills.ts", () => {
  const shown = [...SHARED, ...ONLY.flatMap((o) => o.tools), ...ONCE, ...COURSES]
  assert.deepEqual(shown, [...new Set(shown)])
  assert.deepEqual(listed.filter((t) => !shown.includes(t)), [])
})

test("a tool said to come from courses is in no work", () => {
  assert.deepEqual(COURSES.filter((t) => used.includes(t)), [])
})

/** on the page of their work, and nowhere on the home page: libraries that nobody looks for, or that go without saying */
const LEFT_OUT = [
  "GitHub Actions",
  "Gymnasium",
  "Jest",
  "Keras",
  "NVIDIA Warp",
  "Nerfstudio",
  "Nsight Compute",
  "NumPy",
  "Rollup",
  "Stable-Baselines3",
  "Swin Transformer",
  "Tailwind CSS",
  "Vite",
  "npm",
]

test("a new tool is shown on the home page, or somebody decided that it is not", () => {
  const shown = [...SHARED, ...ONLY.flatMap((o) => o.tools), ...ONCE, ...COURSES]
  assert.deepEqual(used.filter((t) => !shown.includes(t)).sort(), LEFT_OUT)
})
