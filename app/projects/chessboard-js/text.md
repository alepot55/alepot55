## On npm since July 2024

::figure releases

Each square in the figure is one version, above its month. The aim was to drive a chess board from a script. The libraries that turned up either needed jQuery, or drew the pieces and left the rules to someone else.

## One call puts a board on the page

```js
import Chessboard from "@alepot55/chessboardjs"
import pieces from "@alepot55/chessboardjs/pieces"
import "@alepot55/chessboardjs/style.css"

const board = new Chessboard({
  id: "board",
  piecesPath: pieces,
  size: 400,
})

board.movePiece("e2e4", { animate: false })
board.getLegalMoves("g8").map((m) => m.san)
// ["Nh6", "Nf6"]
board.turn() // "b"
```

Moves, legality, undo, history and the end of the game all have a method, so a puzzle or a lesson can play the board without a mouse. The rules come from [chess.js](https://github.com/jhlywa/chess.js), bundled in, and after an illegal move the piece goes back to its square.

## A screen reader hears every piece and every move

Each square says what stands on it, and each move is read aloud when it is played. The arrow keys go from square to square and Enter picks a piece up or puts it down. On a phone a finger drags a piece, and anywhere else on the board it scrolls the page.

Measured beside four other open-source boards in December 2026, it was the only one to refuse a pawn from e2 to e5 by itself. The others leave that check to the page that uses them.

## A page to play on, with an opponent

[The page where you can play](/play/) has three famous positions and a full game. The board is this package. The opponent, a small engine written for that page, runs in the browser.
