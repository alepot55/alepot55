import assert from "node:assert/strict"
import { test } from "node:test"
import { inWords } from "@/lib/in-words"

/** What scripts/markdown.mjs writes for a figure: the words of a screen reader, and nothing it would not say. */
test("a picture is its label, and what is inside it is not said", () => {
  assert.deepEqual(inWords('<svg role="img" aria-label="Error &lt; 5"><text>7</text></svg><svg><text>8</text></svg>'), ["Error < 5"])
})

test("what is hidden, pressed, or true at night only is not said", () => {
  assert.deepEqual(inWords('<p><span aria-hidden="true">x<b>y</b></span>One <button>Next</button><span class="by-day">black</span><span class="by-night">white</span></p>'), ["One black"])
})

test("a link keeps its address, and one that is a row has a line of its own", () => {
  assert.deepEqual(inWords('<div>See <a href="/a">this<!-- --> one</a>.<a class="line block" href="/b"><span>2</span></a></div>'), ["See [this one](/a).", "[2](/b)"])
})

test("a piece cut in the middle of a page stops where its figure ends", () => {
  assert.deepEqual(inWords("<p>In</p></div><p>Out</p>"), ["In"])
})
