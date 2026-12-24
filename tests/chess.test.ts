import assert from "node:assert/strict"
import { test } from "node:test"
import { Chess } from "chess.js"
import data from "@/data/figures/chess.json"
import { Position, think } from "@/lib/chess/engine"

/** The rules and the engine of /play/, beside chess.js, which comes with the board. */

/** how many games of n half moves there are from a position: known numbers, from the Chess Programming Wiki */
const count = (p: Position, n: number): number => p.legal().reduce((sum, m) => (p.make(m), (sum += n > 1 ? count(p, n - 1) : 1), p.unmake(), sum), 0)
const KNOWN: [fen: string, half: number, games: number][] = [
  ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", 4, 197281],
  ["r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", 3, 97862],
  ["8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", 5, 674624],
  ["r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", 4, 422333],
  ["rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", 3, 62379],
]
for (const [fen, half, games] of KNOWN) test(`${games} games of ${half} half moves from ${fen.split(" ")[0]}`, () => assert.equal(count(new Position(fen), half), games))

const endOf = (c: Chess) =>
  c.isCheckmate() ? "checkmate" : c.isStalemate() ? "stalemate" : c.isInsufficientMaterial() ? "bare" : c.isDrawByFiftyMoves() ? "fifty" : c.isThreefoldRepetition() ? "repetition" : null

test("the same moves, names, positions and ends as chess.js, over 10 games at random", () => {
  let seed = 7
  const dice = (n: number) => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), Math.floor((seed / 0x80000000) * n))
  for (let g = 0; g < 10; g++) {
    const c = new Chess()
    const p = new Position(c.fen())
    for (;;) {
      const moves = c.moves({ verbose: true })
      const m = moves[dice(moves.length)]
      assert.deepEqual([p.moves().sort(), p.over(), p.fen()], [moves.map((x) => x.lan).sort(), endOf(c), c.fen()])
      if (endOf(c)) break
      assert.equal(p.san(m.lan), m.san)
      c.move(m.san)
      p.play(m.lan)
    }
  }
})

for (const p of data.positions) {
  test(`${p.id}: the real game reaches the position, and the end is mate in ${p.mate}`, () => {
    const real = new Chess()
    p.san.split(" ").forEach((m) => real.move(m))
    assert.deepEqual([real.fen(), real.history({ verbose: true }).map((m) => m.lan).join(" ")], [p.fen, p.moves])
    const end = new Position(p.fen)
    assert.deepEqual([p.end.split(" ").every((m) => end.play(m)), end.over(), p.end.split(" ").length], [true, "checkmate", 2 * p.mate - 1])
  })

  test(`${p.id}: one first move mates in ${p.mate}, the one that was played`, () => {
    const good = new Position(p.fen).moves().filter((m) => {
      const a = think(p.fen, [m], { depth: 2 * p.mate - 2, ms: 60000 })
      return a.move === null || (a.mate !== null && a.mate < 0 && -a.mate < p.mate)
    })
    assert.deepEqual(good, [p.end.split(" ")[0]])
  })
}
