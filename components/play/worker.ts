import { think, type Limits } from "@/lib/chess/engine"

/** The engine on a thread of its own, so a piece slides while the next move is being looked for. */
self.onmessage = ({ data }: MessageEvent<{ id: number; fen: string; moves: string[]; limits: Limits }>) =>
  self.postMessage({ id: data.id, answer: think(data.fen, data.moves, data.limits) })
