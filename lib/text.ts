import fs from "fs"
import path from "path"
import type { Facts } from "@/lib/types"

/** the write-up of a work, from its folder */
export const textOf = ({ kind, id }: Facts) => fs.readFileSync(path.join(process.cwd(), "app", kind, id, "text.md"), "utf8")
