## 22 versions since July 2024

::figure releases

I wanted to drive a chess board from a script, and what I found either needed jQuery or drew the pieces and left the rules to someone else. It was the first package I published, as `@alepot55/chessboardjs`.

## One call puts a board on the page

```js
import Chessboard from "@alepot55/chessboardjs"

const board = new Chessboard({
  id: "board",
  position: "start",
  piecesPath: "/pieces",
})
board.movePiece("e2e4", { animate: false })
board.getLegalMoves("g8")
board.isCheckmate()
```

Moves, legality, undo, history and the end of the game all have a method, so a puzzle or a lesson can play the board without a mouse. The rules come from [chess.js](https://github.com/jhlywa/chess.js), bundled in, and an illegal move goes back to its square.

## Three famous positions, and a full game

[The page where you can play them](/play/) starts from Paris 1858, with White to mate in two. The board is this package. The opponent is a small engine I wrote for that page, and it runs in the browser.
