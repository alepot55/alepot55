/**
 * The chess page plays by the rules, and answers in time.
 *
 *   node scripts/check-play.mjs                                      the engine and the three positions; half a minute
 *   node scripts/check-play.mjs http://localhost:3333/alepot55       the page too, as a finger on a phone; needs Playwright
 *
 * Needs Node 22.18 or later, which reads TypeScript. The rules are compared with chess.js, which comes with the board.
 */
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { Chess } from "chess.js"
import { Position, think } from "../lib/chess/engine.ts"

let failed = 0
const check = (what, got, want = true) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (!ok) failed++
  console.log(ok ? "ok  " : "FAIL", what, ok ? "" : `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)
}

// ---- the rules ----------------------------------------------------------------------------------

// how many games of n half moves there are from a position: known numbers, from the Chess Programming Wiki
const count = (p, n) => p.legal().reduce((sum, m) => (p.make(m), (sum += n > 1 ? count(p, n - 1) : 1), p.unmake(), sum), 0)
for (const [fen, n, want] of [
  ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", 4, 197281],
  ["r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", 3, 97862],
  ["8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", 5, 674624],
  ["r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", 4, 422333],
  ["rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", 3, 62379],
])
  check(`${want} games of ${n} half moves from ${fen.split(" ")[0]}`, count(new Position(fen), n), want)

// games at random, step by step beside chess.js: the moves, how they are written, the position, the end
let seed = 7
const dice = (n) => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), Math.floor((seed / 0x80000000) * n))
const endOf = (c) =>
  c.isCheckmate() ? "checkmate" : c.isStalemate() ? "stalemate" : c.isInsufficientMaterial() ? "bare" : c.isDrawByFiftyMoves() ? "fifty" : c.isThreefoldRepetition() ? "repetition" : null
let steps = 0
let wrong = null
for (let g = 0; g < 25 && !wrong; g++) {
  const c = new Chess()
  const p = new Position(c.fen())
  while (!wrong) {
    const moves = c.moves({ verbose: true })
    const list = moves.map((m) => m.lan).sort()
    const m = moves[dice(moves.length)]
    if (p.moves().sort().join() !== list.join() || p.over() !== endOf(c) || p.fen() !== c.fen() || (m && p.san(m.lan) !== m.san)) wrong = c.fen()
    if (endOf(c)) break
    c.move(m.san)
    p.play(m.lan)
    steps++
  }
}
check(`the same rules as chess.js over ${steps} half moves at random`, wrong, null)

// ---- the three positions ------------------------------------------------------------------------

const { positions } = JSON.parse(readFileSync(new URL("../data/figures/chess.json", import.meta.url), "utf8"))
for (const p of positions) {
  const real = new Chess()
  p.san.split(" ").forEach((m) => real.move(m))
  check(`${p.id}: the game reaches the position`, [real.fen(), real.history({ verbose: true }).map((m) => m.lan).join(" ")], [p.fen, p.moves])
  const end = new Position(p.fen)
  check(`${p.id}: it ends in mate in ${p.mate}`, [p.end.split(" ").every((m) => end.play(m)), end.over(), p.end.split(" ").length], [true, "checkmate", 2 * p.mate - 1])
  // every first move, answered as well as it can be: one alone mates in time
  const good = new Position(p.fen).moves().filter((m) => {
    const a = think(p.fen, [m], { depth: 2 * p.mate - 2, ms: 60000 })
    return a.move === null || (a.mate !== null && a.mate < 0 && -a.mate < p.mate)
  })
  check(`${p.id}: one first move mates in ${p.mate}, the one that was played`, good, [p.end.split(" ")[0]])
}

// ---- the clock ----------------------------------------------------------------------------------

const slow = [positions[2].fen, "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1"].map((fen) => think(fen, [], { ms: 250 }).ms)
check(`an answer in under 300 milliseconds (${slow.map(Math.round).join(", ")})`, slow.every((ms) => ms < 300))

// ---- the page, as a visitor -----------------------------------------------------------------------

const B = process.argv[2]
if (B) {
  const { chromium } = createRequire(import.meta.url)("playwright")
  const browser = await chromium.launch()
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
    await page.waitForTimeout(300)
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
  await browser.close()
}

console.log(failed ? `${failed} failed` : "all passed")
process.exit(failed ? 1 : 0)
