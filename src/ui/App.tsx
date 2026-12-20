import { createSignal, onCleanup, Show } from "solid-js";
import type { GameSetup } from "../core/gamesetup.ts";
import { Board } from "./Board.tsx";
import { ErrorDialog } from "./ErrorDialog.tsx";
import { createGame } from "./game.ts";
import { GameOverDialog } from "./GameOverDialog.tsx";
import { StartScreen } from "./StartScreen.tsx";
import { strings } from "./strings.ts";
import { Toolbar } from "./Toolbar.tsx";

/** One finished or running game. Remounted (and its signals disposed) for every new setup object. */
function Playing(props: { setup: GameSetup; onNew: () => void }) {
  const game = createGame(props.setup);
  document.title = `${strings.title} - ${strings.modeLabel(game.rules.winLength, game.width, game.height)}`;
  onCleanup(() => {
    document.title = strings.title;
  });
  return (
    <>
      <Toolbar game={game} onNew={props.onNew} />
      <main>
        <Board game={game} />
      </main>
      <GameOverDialog game={game} onNew={props.onNew} />
      <ErrorDialog game={game} onNew={props.onNew} />
    </>
  );
}

export function App() {
  // The last choices are remembered, so the start screen shows them again after "New game".
  const [last, setLast] = createSignal<GameSetup>({ mode: "five", width: 35, height: 25, humanStarts: true });
  const [active, setActive] = createSignal<GameSetup | undefined>(undefined);

  const start = (setup: GameSetup) => {
    setLast(setup);
    setActive({ ...setup }); // a new object each time, so keyed <Show> remounts even for identical settings
  };

  return (
    <div class="app">
      <Show
        when={active()}
        keyed
        fallback={
          <main>
            <StartScreen initial={last()} onStart={start} />
          </main>
        }
      >
        {(setup) => <Playing setup={setup} onNew={() => setActive(undefined)} />}
      </Show>
    </div>
  );
}
