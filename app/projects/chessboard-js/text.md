## On npm since July 2024

::figure releases

Each square in the figure is one version, above its month. The aim was to drive a chess board from a script. The libraries found at the time either needed jQuery or drew the pieces and left the rules to someone else.

## One call puts a board on the page

```js
import Chessboard from "@alepot55/chessboardjs"
import "@alepot55/chessboardjs/dist/chessboard.css"

const board = new Chessboard({
  id: "board",
  piecesPath: "/pieces",
  size: 400,
})

board.movePiece("e2e4", { animate: false })
board.getLegalMoves("g8").map((m) => m.san)
// ["Nh6", "Nf6"]
board.turn() // "b"
```

Moves, legality, undo, history and the end of the game all have a method, so a puzzle or a lesson can play the board without a mouse. The rules come from [chess.js](https://github.com/jhlywa/chess.js), bundled in, and after an illegal move the piece goes back to its square.

## A page to play on, with an opponent

[The page where you can play](/play/) has three famous positions and a full game. The board is this package. The opponent, a small engine written for that page, runs in the browser.
