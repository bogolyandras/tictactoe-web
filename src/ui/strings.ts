/** All user-visible text in one place, so a translation can be added later. */
export const strings = {
  title: "Tic-Tac-Toe",
  boardLabel: "Tic-Tac-Toe board",
  newGame: "New game",
  iStart: "I start",
  about: "About",
  close: "Close",
  gameOver: "Game over",
  won: "You won!",
  lost: "You lost!",
  draw: "The board is full: it's a draw.",
  internalError: "Internal error: start a new game",
  aboutText: "Get five in a row, horizontally, vertically or diagonally, before the computer does. You are O, the computer is X.",
  cellLabel: (x: number, y: number, state: string) => `column ${x + 1}, row ${y + 1}, ${state}`,
} as const;
