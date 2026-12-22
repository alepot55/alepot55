## 22 versions since July 2024

I wanted to drive a chess board from a script, and what I found either needed jQuery or drew the pieces and left the rules to someone else. It was the first package I published, as `@alepot55/chessboardjs`.

## One call puts a board on the page

```js
import Chessboard from "@alepot55/chessboardjs"

const board = new Chessboard({ id: "board", position: "start", piecesPath: "/pieces" })
board.movePiece("e2e4")
board.getLegalMoves("g8")
board.isCheckmate()
```

Moves, legality, undo, history and the end of the game all have a method, so a puzzle or a lesson can play the board without a mouse.

## The rules are chess.js, bundled in

The package includes [chess.js](https://github.com/jhlywa/chess.js) and checks every move against it. You install one thing, and an illegal move goes back to its square. It is written in JavaScript, with styles you can replace.
