/**
 * The chess page, as a visitor with a finger on a phone: `npm run browser -- play`. The rules and the engine have their own tests.
 */
import { readFileSync } from "node:fs"
import { isDeepStrictEqual } from "node:util"
import { Chess } from "chess.js"
import { Position, think } from "../../lib/chess/engine.ts"

const { positions } = JSON.parse(readFileSync(new URL("../../data/figures/chess.json", import.meta.url), "utf8"))

export async function play({ browser, B, check }) {
  // the engine of the page has a second to answer in
  const slow = [positions[2].fen, "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1"].map((fen) => think(fen, [], { ms: 250 }).ms)
  check(`an answer in under 300 milliseconds (${slow.map(Math.round).join(", ")})`, slow.every((ms) => ms < 300))

  const context = await browser.newContext({ viewport: { width: 412, height: 780 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  page.on("pageerror", (e) => check("no errors", e.message, null))

  const open = async (hash) => {
    await page.goto("about:blank")
    await page.goto(`${B}/play/${hash}`)
    await page.waitForSelector("#game-board .square img")
    await page.waitForTimeout(150)
  }
  const hash = () => page.evaluate(() => location.hash)
  const line = () => page.locator(".play [aria-live]").innerText()
  /** the pieces the package shows, as a list of squares */
  const board = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#game-board .square")].flatMap((s) => [...s.querySelectorAll("img.piece")].map((i) => [s.id, i.src.match(/(\w\w)\.svg/)[1]])).sort()))
  const want = (fen, moves) => {
    const p = new Position(fen)
    moves.forEach((m) => p.play(m))
    const all = {}
    for (const f of "abcdefgh") for (let r = 1; r <= 8; r++) if (p.at(f + r)) all[f + r] = p.at(f + r)
    return all
  }
  const START = new Chess().fen()
  const centre = async (id) => {
    const r = await page.locator(`#game-board #${id}`).boundingBox()
    return [r.x + r.width / 2, r.y + r.height / 2]
  }
  const tap = async (id) => page.touchscreen.tap(...(await centre(id)))
  const settled = async () => {
    await page.waitForFunction(() => !/thinking/.test(document.querySelector(".play [aria-live]").innerText))
    // the words come before the piece lands, by a quarter of a second on a slow machine. A board that never gets there fails its own check
    const start = positions.find((p) => p.id === page.url().split("#")[1]?.split("/")[0])?.fen ?? START
    for (let i = 0; i < 40 && !isDeepStrictEqual(await board(), want(start, await played())); i++) await page.waitForTimeout(50)
    await page.waitForTimeout(100)
  }
  const move = async (m) => {
    const was = await hash()
    await tap(m.slice(0, 2))
    await tap(m.slice(2, 4))
    if (m[4]) {
      await page.waitForSelector("#game-board .choice")
      await page.locator(`#game-board .choice img[src*="/${m[4]}"]`).tap()
    }
    await page.waitForFunction((w) => location.hash !== w, was)
    await settled()
  }
  const played = async () => (await hash()).split("/").filter((w) => /^[a-h]\d[a-h]\d[qrbn]?$/.test(w))

  for (const p of positions) {
    await open(`#${p.id}`)
    for (let i = 0; i < p.mate; i++) {
      // the engine may choose another defence than the real game did, so the way is found again at each step
      await move(think(p.fen, await played(), { depth: 2 * p.mate, ms: 5000 }).move)
    }
    check(`${p.id}: solved in ${p.mate}`, [/^Checkmate/.test(await line()), (await played()).length], [true, 2 * p.mate - 1])
  }

  await open("#paris")
  await move("b3e6")
  check("a wrong move is told", /mate in two is gone/.test(await line()))
  await page.getByRole("button", { name: "Take back" }).tap()
  await page.waitForTimeout(400)
  check("take back", [await hash(), await board()], ["#paris", want(positions[0].fen, [])])
  await page.getByRole("button", { name: "Show answer" }).tap()
  await page.waitForTimeout(4000)
  check("the answer", await board(), want(positions[0].fen, positions[0].end.split(" ")))

  await open("#game")
  await tap("e2")
  await tap("e5")
  await page.waitForTimeout(300)
  check("a move that is not legal is not played", [await hash(), await board()], ["#game", want(START, [])])
  await tap("e7")
  await tap("e5")
  await page.waitForTimeout(300)
  check("the other side's pieces do not move", await hash(), "#game")

  await open("#game/e2e4/e7e5/g1f3/b8c6/f1c4/g8f6")
  await move("e1g1")
  check("castling", [(await played())[6], (await board()).g1, (await board()).f1], ["e1g1", "kw", "rw"])
  const before = [await hash(), await board()]
  await page.reload()
  await page.waitForSelector("#game-board .square img")
  await page.waitForTimeout(400)
  check("a reload in the middle", [await hash(), await board()], before)

  await open("#game/e2e4/a7a6/e4e5/d7d5")
  await move("e5d6")
  check("a pawn taken in passing", [(await played())[4], (await board()).d5 ?? null], ["e5d6", null])

  await open("#game/a2a4/b7b5/a4b5/a7a6/b5a6/c8b7/a6b7/b8c6")
  await move("b7a8n")
  check("a pawn becomes a knight", (await played())[8], "b7a8n")
  check("and the board shows it", await board(), want(START, await played()))

  await open("#game/f2f3/e7e5")
  await move("g2g4")
  check("the engine mates when it can", [await line(), (await played())[3]], ["Checkmate, Black wins.", "d8h4"])
  await open("#game/e2e3/a7a5/d1h5/a8a6/h5a5/h7h5/h2h4/a6h6/a5c7/f7f6/c7d7/e8f7/d7b7/d8d3/b7b8/d3h7/b8c8/f7g6")
  await move("c8e6")
  check("stalemate", /^Stalemate, a draw/.test(await line()))

  await open("#game/hard")
  await page.getByRole("button", { name: "Change sides" }).tap()
  await page.waitForTimeout(200)
  await settled()
  check("change sides, and White opens", [(await hash()).startsWith("#game/black/hard/"), (await played()).length], [true, 1])

  await open("#game/e2e5/e2e4")
  check("an address that is not a game opens a new one", await hash(), "#game")

  // a finger that drags
  await open("#game")
  const cdp = await context.newCDPSession(page)
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] })
  const [x0, y0] = await centre("e2")
  const [x1, y1] = await centre("e4")
  await touch("touchStart", x0, y0)
  for (let i = 1; i <= 8; i++) await touch("touchMove", x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8)
  await touch("touchEnd")
  await page.waitForFunction(() => location.hash !== "#game")
  await settled()
  check("a piece can be dragged", [(await played())[0], (await played()).length], ["e2e4", 2])
  check("and the board shows it", await board(), want(START, await played()))

  // the keyboard
  await open("#paris")
  await page.locator('.play-board button[tabindex="0"]').focus()
  for (const k of ["ArrowUp", "ArrowLeft", "ArrowLeft", "ArrowLeft", "Enter", "ArrowUp", "ArrowUp", "ArrowUp", "ArrowUp", "ArrowUp", "Enter"]) await page.keyboard.press(k)
  await page.waitForFunction(() => location.hash !== "#paris")
  await settled()
  check("the keyboard plays", (await played())[0], "b3b8")

  // a whole game against the page, at the strength it starts with
  await open("#game")
  let ends = null
  const times = []
  for (let i = 0; i < 120 && !ends; i++) {
    const moves = await played()
    const p = new Position(START)
    moves.forEach((m) => p.play(m))
    ends = p.over()
    if (ends) break
    const at = Date.now()
    await move(think(START, moves, { ms: 120 }).move)
    times.push(Date.now() - at)
  }
  const all = await played()
  check(`a whole game of ${all.length} half moves, to ${ends}: ${await line()}`, await board(), want(START, all))
  times.sort((a, b) => a - b)
  console.log(`     from the tap to the end of the answer: ${times[times.length >> 1]} milliseconds in the middle, ${times.at(-1)} at most`)
  await context.close()
}
