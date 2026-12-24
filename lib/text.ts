import fs from "fs"
import path from "path"
import type { Facts } from "@/lib/types"

/** the write-up of a work, from its folder, with the `values` of its facts where it names them: {{asOf}}. A name that is not there stops the build */
export const textOf = ({ kind, id, values = {} }: Facts) =>
  fs.readFileSync(path.join(process.cwd(), "app", kind, id, "text.md"), "utf8").replace(/{{(.*?)}}/g, (_, name: string) => {
    if (!(name in values)) throw new Error(`the write-up of ${id} asks for {{${name}}}, which its facts do not have`)
    return values[name]
  })
