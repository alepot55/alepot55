/** Lets the tests import the site as the site does: "@/lib/works" without an extension, and JSON as a module. Node reads the types away by itself. */
import { existsSync, readFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = new URL("../", import.meta.url)

registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith("@/")) return next(name, context)
    const at = fileURLToPath(new URL(name.slice(2), root))
    const file = [at, `${at}.ts`].find((f) => existsSync(f))
    return next(file ? pathToFileURL(file).href : name, context)
  },
  load(url, context, next) {
    if (!url.endsWith(".json") || !url.startsWith(root.href)) return next(url, context)
    return { format: "module", shortCircuit: true, source: `export default ${readFileSync(new URL(url), "utf8")}` }
  },
})
