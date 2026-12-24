import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

/** public/media/room.bin, which scripts/figures/room.py writes and room-gl.ts of SplatSLAM reads. */
const file = readFileSync("public/media/room.bin")
const [many, stops] = [file.readUInt32LE(0), file.readUInt32LE(4)]
const PLACE = 5 * 4
const path = Array.from({ length: stops }, (_, i) => file.readFloatLE(8 + 9 * 4 + i * PLACE))

test("the room is whole, and light enough for a phone", () => {
  assert.equal(file.length, 8 + 9 * 4 + stops * PLACE + many * 17)
  assert.ok(file.length < 1.2e6, `${file.length} bytes`)
})

test("the room turns from left to right, and opens on a view the clip had", () => {
  assert.deepEqual(path, path.toSorted((a, b) => a - b))
  const start = Number(readFileSync("app/projects/slam-gaussian-splatting/figures/room.tsx", "utf8").match(/const START: Place = \[(-?[\d.]+)/)![1])
  assert.ok(path[0] < start && start < path.at(-1)!)
  assert.equal(start, Number(readFileSync("scripts/figures/room.py", "utf8").match(/^START = (-?[\d.]+)/m)![1]), "the still is painted from another view")
})
