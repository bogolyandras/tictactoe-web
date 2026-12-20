import { Board } from "./Board.tsx";
import { ErrorDialog } from "./ErrorDialog.tsx";
import { createGame } from "./game.ts";
import { GameOverDialog } from "./GameOverDialog.tsx";
import { Toolbar } from "./Toolbar.tsx";

export function App() {
  const game = createGame();
  return (
    <div class="app">
      <Toolbar game={game} />
      <main>
        <Board game={game} />
      </main>
      <GameOverDialog game={game} />
      <ErrorDialog game={game} />
    </div>
  );
}
