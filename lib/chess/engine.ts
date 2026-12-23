/**
 * A small chess engine, for the board of /play/. It knows the rules, looks as many moves ahead as
 * the clock allows, and answers with one move. No dependency, no page: scripts/check-play.mjs runs
 * it in Node, components/play/worker.ts in the browser.
 *
 * Search: iterative deepening, alpha-beta, a table of positions already seen, captures to the end,
 * one ply more when in check. Nothing is pruned that could hide a mate, so when it says "mate in 2"
 * after looking 4 half moves ahead, there is no faster one.
 */

// ---- the board ----------------------------------------------------------------------------------
// 16 by 8 cells, the right half unused: a step off the board has a bit of 0x88 set.

const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6
const BLACK = 8
const OFF = 0x88
const NONE = 127

const KNIGHT = [33, 31, 18, 14, -14, -18, -31, -33]
const DIAGONAL = [17, 15, -15, -17]
const STRAIGHT = [16, 1, -1, -16]
const AROUND = [...STRAIGHT, ...DIAGONAL]

const LETTERS = " pnbrqk"
const cell = (name: string) => name.charCodeAt(0) - 97 + (name.charCodeAt(1) - 49) * 16
const name = (at: number) => String.fromCharCode(97 + (at & 7), 49 + (at >> 4))

// a move is one number: from, to, the piece a pawn turns into, and what is special about it
const CASTLE = 1, PASSING = 2, DOUBLE = 3
const pack = (from: number, to: number, turn = 0, kind = 0) => from | (to << 7) | (turn << 14) | (kind << 17)
const from = (m: number) => m & 127
const to = (m: number) => (m >> 7) & 127
const turn = (m: number) => (m >> 14) & 7
const kind = (m: number) => m >> 17
const text = (m: number) => name(from(m)) + name(to(m)) + (turn(m) ? LETTERS[turn(m)] : "")

// ---- what a piece is worth, and where -----------------------------------------------------------
// The tables of the "simplified evaluation function" of the Chess Programming Wiki, from White's
// side with rank 8 first. Kings and pawns have a second one, for when few pieces are left.

const WORTH = [0, 100, 320, 330, 500, 900, 0]
const PLACE = [
  [],
  [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
]
const LATE_KING = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
const LATE_PAWN = [0, 120, 75, 45, 25, 12, 5, 0]
/** how much of the opening is left: 24 with every piece on the board, 0 with kings and pawns */
const PHASE = [0, 0, 1, 1, 2, 4, 0]

const EARLY = new Int16Array(16 * 128)
const LATE = new Int16Array(16 * 128)
for (let type = P; type <= K; type++)
  for (let at = 0; at < 128; at++) {
    if (at & OFF) continue
    const white = (7 - (at >> 4)) * 8 + (at & 7)
    const black = (at >> 4) * 8 + (at & 7)
    const late = (i: number) => (type === K ? LATE_KING[i] : type === P ? LATE_PAWN[i >> 3] : PLACE[type][i])
    EARLY[(type << 7) | at] = WORTH[type] + PLACE[type][white]
    LATE[(type << 7) | at] = WORTH[type] + late(white)
    EARLY[((type | BLACK) << 7) | at] = -WORTH[type] - PLACE[type][black]
    LATE[((type | BLACK) << 7) | at] = -WORTH[type] - late(black)
  }

// ---- a number for each position -----------------------------------------------------------------

let seed = 0x2f6e2b1
const random = () => {
  seed ^= seed << 13
  seed ^= seed >>> 17
  seed ^= seed << 5
  return seed | 0
}
const KEY_A = Int32Array.from({ length: 16 * 128 }, random)
const KEY_B = Int32Array.from({ length: 16 * 128 }, random)
const RIGHTS_A = Int32Array.from({ length: 16 }, random)
const RIGHTS_B = Int32Array.from({ length: 16 }, random)
const PASS_A = Int32Array.from({ length: 128 }, random)
const PASS_B = Int32Array.from({ length: 128 }, random)
const SIDE_A = random()
const SIDE_B = random()

/** castling rights a move from or to this square takes away */
const LOSES = new Uint8Array(128)
LOSES[cell("e1")] = 3
LOSES[cell("h1")] = 1
LOSES[cell("a1")] = 2
LOSES[cell("e8")] = 12
LOSES[cell("h8")] = 4
LOSES[cell("a8")] = 8

const MOST = 256 // moves in a position, more than any has
const DEEP = 96 // half moves below the root

export type End = "checkmate" | "stalemate" | "bare" | "fifty" | "repetition"

/** A position, and the rules of the game on it. */
export class Position {
  board = new Uint8Array(128)
  side = 0
  rights = 0
  passing = NONE
  quiet = 0
  kings = [0, 0]
  early = 0
  late = 0
  phase = 0
  a = 0
  b = 0
  /** what a move destroys, to give it back */
  private past: number[] = []
  /** the keys of the positions of this game, for repetition */
  seen: number[] = []

  constructor(fen: string) {
    const [rows, side, rights, passing, quiet] = fen.split(" ")
    let at = 112
    for (const c of rows) {
      if (c === "/") at -= 24
      else if (c >= "1" && c <= "8") at += Number(c)
      else {
        const type = LETTERS.indexOf(c.toLowerCase())
        this.put(at++, type | (c === c.toLowerCase() ? BLACK : 0))
      }
    }
    this.side = side === "b" ? BLACK : 0
    for (const c of rights ?? "") this.rights |= { K: 1, Q: 2, k: 4, q: 8 }[c] ?? 0
    this.quiet = Number(quiet) || 0
    this.a ^= RIGHTS_A[this.rights]
    this.b ^= RIGHTS_B[this.rights]
    if (this.side) this.flipSide()
    if (passing && passing !== "-") this.setPassing(cell(passing))
  }

  private flipSide() {
    this.a ^= SIDE_A
    this.b ^= SIDE_B
  }

  private setPassing(at: number) {
    // only when a pawn stands ready to take: otherwise the position is the same as without it
    const pawn = P | this.side
    const back = this.side ? 16 : -16
    const ready = at !== NONE && [at + back - 1, at + back + 1].some((s) => !(s & OFF) && this.board[s] === pawn)
    this.passing = ready ? at : NONE
    if (ready) {
      this.a ^= PASS_A[at]
      this.b ^= PASS_B[at]
    }
  }

  private put(at: number, piece: number) {
    const i = (piece << 7) | at
    this.board[at] = piece
    this.early += EARLY[i]
    this.late += LATE[i]
    this.phase += PHASE[piece & 7]
    this.a ^= KEY_A[i]
    this.b ^= KEY_B[i]
    if ((piece & 7) === K) this.kings[piece >> 3] = at
  }

  private take(at: number) {
    const piece = this.board[at]
    const i = (piece << 7) | at
    this.board[at] = 0
    this.early -= EARLY[i]
    this.late -= LATE[i]
    this.phase -= PHASE[piece & 7]
    this.a ^= KEY_A[i]
    this.b ^= KEY_B[i]
  }

  /** is this square under attack by that side (0 white, 8 black)? */
  attacked(at: number, by: number): boolean {
    const board = this.board
    const step = by ? 16 : -16
    if (!((at + step - 1) & OFF) && board[at + step - 1] === (P | by)) return true
    if (!((at + step + 1) & OFF) && board[at + step + 1] === (P | by)) return true
    for (const d of KNIGHT) if (!((at + d) & OFF) && board[at + d] === (N | by)) return true
    for (let i = 0; i < 8; i++) {
      const d = AROUND[i]
      let s = at + d
      if (s & OFF) continue
      if (board[s] === (K | by)) return true
      while (!(s & OFF)) {
        const piece = board[s]
        if (piece) {
          if (piece === (Q | by) || piece === ((i < 4 ? R : B) | by)) return true
          break
        }
        s += d
      }
    }
    return false
  }

  check() {
    return this.attacked(this.kings[this.side >> 3], this.side ^ BLACK)
  }

  /** every move of the pieces, also the ones that leave the king in check. Returns how many. */
  generate(list: Int32Array, captures = false): number {
    const { board, side } = this
    const foe = side ^ BLACK
    let n = 0
    for (let at = 0; at < 120; at++) {
      if (at & OFF) {
        at += 7
        continue
      }
      const piece = board[at]
      if (!piece || (piece & BLACK) !== side) continue
      const type = piece & 7
      if (type === P) {
        const up = side ? -16 : 16
        const last = side ? 0 : 7
        const one = at + up
        const promotes = one >> 4 === last
        if (!board[one] && (!captures || promotes)) {
          if (promotes) for (let t = Q; t >= N; t--) list[n++] = pack(at, one, t)
          else {
            list[n++] = pack(at, one)
            if (at >> 4 === (side ? 6 : 1) && !board[one + up]) list[n++] = pack(at, one + up, 0, DOUBLE)
          }
        }
        for (const s of [one - 1, one + 1]) {
          if (s & OFF) continue
          if (board[s] && (board[s] & BLACK) === foe) {
            if (promotes) for (let t = Q; t >= N; t--) list[n++] = pack(at, s, t)
            else list[n++] = pack(at, s)
          } else if (s === this.passing) list[n++] = pack(at, s, 0, PASSING)
        }
        continue
      }
      const ways = type === N ? KNIGHT : type === B ? DIAGONAL : type === R ? STRAIGHT : AROUND
      const slides = type === B || type === R || type === Q
      for (const d of ways) {
        for (let s = at + d; !(s & OFF); s += d) {
          if (!board[s]) {
            if (!captures) list[n++] = pack(at, s)
          } else {
            if ((board[s] & BLACK) === foe) list[n++] = pack(at, s)
            break
          }
          if (!slides) break
        }
      }
      if (type === K && !captures && this.rights & (side ? 12 : 3) && !this.attacked(at, foe)) {
        if (this.rights & (side ? 4 : 1) && !board[at + 1] && !board[at + 2] && !this.attacked(at + 1, foe)) list[n++] = pack(at, at + 2, 0, CASTLE)
        if (this.rights & (side ? 8 : 2) && !board[at - 1] && !board[at - 2] && !board[at - 3] && !this.attacked(at - 1, foe)) list[n++] = pack(at, at - 2, 0, CASTLE)
      }
    }
    return n
  }

  /** plays a move. False, with nothing changed, if it leaves the king in check. */
  make(m: number): boolean {
    const { board, side } = this
    const f = from(m)
    const t = to(m)
    const k = kind(m)
    const piece = board[f]
    const hit = k === PASSING ? t + (side ? 16 : -16) : t
    const taken = board[hit]
    this.past.push(m, taken, this.rights, this.passing, this.quiet, this.early, this.late, this.phase, this.a, this.b)
    this.seen.push(this.a, this.b)

    if (taken) this.take(hit)
    this.take(f)
    this.put(t, turn(m) ? turn(m) | side : piece)
    if (k === CASTLE) {
      const [rook, home] = t > f ? [t + 1, t - 1] : [t - 2, t + 1]
      this.take(rook)
      this.put(home, R | side)
    }
    if (this.passing !== NONE) {
      this.a ^= PASS_A[this.passing]
      this.b ^= PASS_B[this.passing]
      this.passing = NONE
    }
    const left = this.rights & ~(LOSES[f] | LOSES[t])
    if (left !== this.rights) {
      this.a ^= RIGHTS_A[this.rights] ^ RIGHTS_A[left]
      this.b ^= RIGHTS_B[this.rights] ^ RIGHTS_B[left]
      this.rights = left
    }
    this.quiet = taken || (piece & 7) === P ? 0 : this.quiet + 1
    this.side ^= BLACK
    this.flipSide()
    if (k === DOUBLE) this.setPassing((f + t) >> 1)
    if (this.attacked(this.kings[side >> 3], this.side)) {
      this.unmake()
      return false
    }
    return true
  }

  unmake() {
    const past = this.past
    const [m, taken, rights, passing, quiet, early, late, phase, a, b] = past.splice(past.length - 10)
    this.seen.length -= 2
    this.side ^= BLACK
    const { board, side } = this
    const f = from(m)
    const t = to(m)
    const k = kind(m)
    const piece = turn(m) ? P | side : board[t]
    board[t] = 0
    board[f] = piece
    if ((piece & 7) === K) this.kings[side >> 3] = f
    if (taken) board[k === PASSING ? t + (side ? 16 : -16) : t] = taken
    if (k === CASTLE) {
      const [rook, home] = t > f ? [t + 1, t - 1] : [t - 2, t + 1]
      board[home] = 0
      board[rook] = R | side
    }
    this.rights = rights
    this.passing = passing
    this.quiet = quiet
    this.early = early
    this.late = late
    this.phase = phase
    this.a = a
    this.b = b
  }

  legal(): number[] {
    const list = new Int32Array(MOST)
    const n = this.generate(list)
    const moves: number[] = []
    for (let i = 0; i < n; i++)
      if (this.make(list[i])) {
        this.unmake()
        moves.push(list[i])
      }
    return moves
  }

  /** the moves in the notation of the board: e2e4, e7e8q */
  moves(): string[] {
    return this.legal().map(text)
  }

  /** plays a move written like that. False if it is not legal here. */
  play(move: string): boolean {
    const m = this.legal().find((l) => text(l) === move)
    return m !== undefined && this.make(m)
  }

  /** what stands on a square: "pw" is a white pawn, null an empty square */
  at(square: string): string | null {
    const piece = this.board[cell(square)]
    return piece ? LETTERS[piece & 7] + (piece & BLACK ? "b" : "w") : null
  }

  /** how a move is written down, before it is played: Nxb8, O-O, e8=Q+ */
  san(move: string): string {
    const legal = this.legal()
    const m = legal.find((l) => text(l) === move)
    if (m === undefined) return move
    const type = this.board[from(m)] & 7
    const takes = this.board[to(m)] || kind(m) === PASSING ? "x" : ""
    let out = ""
    if (kind(m) === CASTLE) out = to(m) > from(m) ? "O-O" : "O-O-O"
    else if (type === P) out = (takes ? move[0] + "x" : "") + name(to(m)) + (turn(m) ? "=" + LETTERS[turn(m)].toUpperCase() : "")
    else {
      // when two pieces of a kind can go there, the file tells them apart, or the rank, or both
      const twins = legal.filter((l) => l !== m && to(l) === to(m) && this.board[from(l)] === this.board[from(m)])
      const file = twins.some((l) => (from(l) & 7) === (from(m) & 7))
      const rank = twins.some((l) => from(l) >> 4 === from(m) >> 4)
      out = LETTERS[type].toUpperCase() + (twins.length ? (!file ? move[0] : !rank ? move[1] : move.slice(0, 2)) : "") + takes + name(to(m))
    }
    this.make(m)
    if (this.check()) out += this.legal().length ? "+" : "#"
    this.unmake()
    return out
  }

  fen(): string {
    const rows: string[] = []
    for (let r = 7; r >= 0; r--) {
      let row = ""
      let gap = 0
      for (let f = 0; f < 8; f++) {
        const piece = this.board[r * 16 + f]
        if (!piece) gap++
        else {
          const letter = LETTERS[piece & 7]
          row += (gap || "") + (piece & BLACK ? letter : letter.toUpperCase())
          gap = 0
        }
      }
      rows.push(row + (gap || ""))
    }
    const rights = [..."KQkq"].filter((_, i) => this.rights & (1 << i)).join("") || "-"
    const passing = this.passing === NONE ? "-" : name(this.passing)
    return `${rows.join("/")} ${this.side ? "b" : "w"} ${rights} ${passing} ${this.quiet} ${1 + (this.seen.length >> 2)}`
  }

  /** the position came up before, since the last capture or pawn move, at least so many times */
  repeated(times = 1): boolean {
    const { seen } = this
    for (let i = seen.length - 4, n = this.quiet; i >= 0 && n >= 2; i -= 4, n -= 2) if (seen[i] === this.a && seen[i + 1] === this.b && --times === 0) return true
    return false
  }

  /** how the game ended, or null while it goes on */
  over(): End | null {
    if (!this.legal().length) return this.check() ? "checkmate" : "stalemate"
    if (this.bare()) return "bare"
    if (this.quiet >= 100) return "fifty"
    return this.repeated(2) ? "repetition" : null
  }

  /** neither side has enough left to mate: two kings and at most one knight or bishop */
  bare(): boolean {
    if (this.phase > 1) return false
    for (let at = 0; at < 120; at++) if (!(at & OFF) && (this.board[at] & 7) === P) return false
    return true
  }

  /** hundredths of a pawn, seen by the side to move */
  value(): number {
    const phase = Math.min(24, this.phase)
    let v = Math.round((this.early * phase + this.late * (24 - phase)) / 24)
    // with a won ending the lone king goes to the edge and the other comes near, or no mate is ever seen
    if (phase <= 10 && Math.abs(v) > 300) {
      const lost = this.kings[v > 0 ? 1 : 0]
      const won = this.kings[v > 0 ? 0 : 1]
      const edge = Math.max(3 - (lost & 7), (lost & 7) - 4) + Math.max(3 - (lost >> 4), (lost >> 4) - 4)
      const apart = Math.abs((lost & 7) - (won & 7)) + Math.abs((lost >> 4) - (won >> 4))
      v += (v > 0 ? 1 : -1) * (edge * 12 - apart * 5)
    }
    return this.side ? -v : v
  }
}

// ---- the search ---------------------------------------------------------------------------------

const MATE = 30000
const FAR = MATE - 200 // a score past this is a mate, and says how far
const SIZE = 1 << 17
const EXACT = 1, LOWER = 2, UPPER = 3

const table = { key: new Int32Array(SIZE), move: new Int32Array(SIZE), score: new Int16Array(SIZE), depth: new Int8Array(SIZE), bound: new Uint8Array(SIZE) }
const lists = Array.from({ length: DEEP + 2 }, () => new Int32Array(MOST))
const ranks = Array.from({ length: DEEP + 2 }, () => new Int32Array(MOST))
const killers = new Int32Array(DEEP + 2)
const history = new Int32Array(16 * 128)

export interface Limits {
  /** milliseconds it may think */
  ms?: number
  /** half moves it looks ahead, at most */
  depth?: number
  /** plays any move this close to the best, in hundredths of a pawn: a weaker, less regular opponent */
  loose?: number
}

export interface Answer {
  /** e7e5, or null when the game is over */
  move: string | null
  /** hundredths of a pawn, for the side that moves */
  score: number
  /** moves to mate: 2 if the side to move mates in two, -2 if it is mated in two */
  mate: number | null
  depth: number
  nodes: number
  ms: number
}

const now = () => performance.now()

/** The best move after these moves from this position. */
export function think(fen: string, moves: string[], { ms = 250, depth: most = 64, loose = 0 }: Limits = {}): Answer {
  const began = now()
  const p = new Position(fen)
  for (const m of moves) if (!p.play(m)) throw new Error(`${m} is not legal here`)
  table.key.fill(0)
  table.bound.fill(0)
  history.fill(0)
  killers.fill(0)
  let nodes = 0
  let out = false

  const late = () => (nodes & 255) === 0 && now() - began > ms

  /** the most promising first: the move of the table, captures of the largest by the smallest, then what worked elsewhere */
  const order = (n: number, ply: number, first: number) => {
    const list = lists[ply]
    const rank = ranks[ply]
    for (let i = 0; i < n; i++) {
      const m = list[i]
      const hit = p.board[to(m)] & 7
      rank[i] = m === first ? 1 << 30 : hit ? (1 << 24) + hit * 16 - (p.board[from(m)] & 7) : turn(m) === Q ? 1 << 24 : m === killers[ply] ? 1 << 23 : history[(p.board[from(m)] << 7) | to(m)]
    }
  }
  const next = (i: number, n: number, ply: number) => {
    const list = lists[ply]
    const rank = ranks[ply]
    let best = i
    for (let j = i + 1; j < n; j++) if (rank[j] > rank[best]) best = j
    if (best !== i) {
      const m = list[i], r = rank[i]
      list[i] = list[best]
      rank[i] = rank[best]
      list[best] = m
      rank[best] = r
    }
    return list[i]
  }

  /** captures only, until nothing hangs. Out of check every move is tried. */
  const settle = (alpha: number, beta: number, ply: number): number => {
    nodes++
    if (late()) out = true
    if (out) return 0
    const check = p.check()
    if (!check || ply >= DEEP) {
      const v = p.value()
      if (v >= beta || ply >= DEEP) return v
      if (v > alpha) alpha = v
    }
    const n = p.generate(lists[ply], !check)
    order(n, ply, 0)
    let best = check ? ply - MATE : alpha
    for (let i = 0; i < n; i++) {
      if (!p.make(next(i, n, ply))) continue
      const v = -settle(-beta, -alpha, ply + 1)
      p.unmake()
      if (out) return 0
      if (v > best) best = v
      if (v > alpha) alpha = v
      if (alpha >= beta) break
    }
    return best
  }

  const search = (alpha: number, beta: number, depth: number, ply: number): number => {
    if (p.quiet >= 100 || p.repeated() || p.bare()) return p.quiet >= 100 && p.check() && !p.legal().length ? ply - MATE : 0
    const check = p.check()
    if (check) depth++
    if (depth <= 0 || ply >= DEEP) return settle(alpha, beta, ply)
    nodes++
    if (late()) out = true
    if (out) return 0

    const slot = p.a & (SIZE - 1)
    let first = 0
    if (table.bound[slot] && table.key[slot] === p.b) {
      first = table.move[slot]
      if (table.depth[slot] >= depth) {
        let v = table.score[slot]
        if (v > FAR) v -= ply
        else if (v < -FAR) v += ply
        const bound = table.bound[slot]
        if (bound === EXACT || (bound === LOWER && v >= beta) || (bound === UPPER && v <= alpha)) return v
      }
    }

    const n = p.generate(lists[ply])
    order(n, ply, first)
    let best = -Infinity
    let chosen = 0
    const floor = alpha
    for (let i = 0; i < n; i++) {
      const m = next(i, n, ply)
      const quiet = !p.board[to(m)] && !turn(m)
      const who = p.board[from(m)]
      if (!p.make(m)) continue
      const v = -search(-beta, -alpha, depth - 1, ply + 1)
      p.unmake()
      if (out) return 0
      if (v > best) {
        best = v
        chosen = m
      }
      if (v > alpha) alpha = v
      if (alpha >= beta) {
        if (quiet) {
          killers[ply] = m
          history[(who << 7) | to(m)] += depth * depth
        }
        break
      }
    }
    if (best === -Infinity) return check ? ply - MATE : 0
    table.key[slot] = p.b
    table.move[slot] = chosen
    table.score[slot] = best > FAR ? best + ply : best < -FAR ? best - ply : best
    table.depth[slot] = depth
    table.bound[slot] = best <= floor ? UPPER : best >= beta ? LOWER : EXACT
    return best
  }

  const root = p.legal()
  const answer = (m: number | undefined, score: number, depth: number): Answer => ({
    move: m === undefined ? null : text(m),
    score,
    mate: score > FAR ? (MATE - score + 1) >> 1 : score < -FAR ? -((MATE + score) >> 1) : null,
    depth,
    nodes,
    ms: now() - began,
  })
  if (!root.length) return answer(undefined, p.check() ? -MATE : 0, 0)

  let line = root.map((m) => ({ m, v: 0 }))
  let done = answer(root[0], 0, 0)
  for (let depth = 1; depth <= most; depth++) {
    let alpha = -MATE - 1
    const seen: typeof line = []
    for (const { m } of line) {
      p.make(m)
      // a loose opponent has to know the value of each move, the strong one only the best
      const v = -search(-MATE - 1, loose ? MATE + 1 : -alpha, depth - 1, 1)
      p.unmake()
      if (out) break
      seen.push({ m, v })
      if (v > alpha) alpha = v
    }
    if (seen.length) {
      const best = seen.reduce((a, b) => (b.v > a.v ? b : a))
      // cut short, the first move it looked at was the best so far: anything better is news
      if (!out || best.v > done.score || done.depth === 0) done = answer(best.m, best.v, out ? depth - 1 : depth)
    }
    if (out) break
    line = [...seen].sort((a, b) => b.v - a.v)
    if (Math.abs(alpha) >= MATE - depth || (root.length === 1 && depth >= 4 && !loose)) break
  }
  if (loose && line.length) {
    const near = line.filter((l) => l.v >= line[0].v - loose && Math.abs(l.v) < FAR)
    const pick = near[Math.floor(Math.random() * near.length)]
    if (pick && Math.abs(line[0].v) < FAR) return { ...answer(pick.m, pick.v, done.depth) }
  }
  return { ...done, nodes, ms: now() - began }
}
