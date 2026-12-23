import { base } from "@/lib/site"

const BACK = "rnbqkbnr"

/** The board at the start of a game, as a picture, with the pieces where the package puts them. */
export function ChessStill() {
  return (
    <div className="empty-board grid aspect-square grid-cols-8 grid-rows-8">
      {Array.from({ length: 64 }, (_, i) => {
        const row = i >> 3
        const col = i & 7
        const piece = row === 0 ? `${BACK[col]}b` : row === 1 ? "pb" : row === 6 ? "pw" : row === 7 ? `${BACK[col]}w` : null
        return <span key={i}>{piece && <img src={`${base}/pieces/${piece}.svg`} alt="" width={45} height={45} loading="lazy" decoding="async" className="h-full w-full p-[5%]" />}</span>
      })}
    </div>
  )
}
