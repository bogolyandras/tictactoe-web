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

/** Small screens (phones) get 3 x 3; everything else gets 5 in a row on 35 x 25. Decided once at load. */
export function defaultSetup(): GameSetup {
  const small = typeof matchMedia === "function" && matchMedia("(max-width: 700px)").matches;
  return small
    ? { mode: "three", width: 3, height: 3, humanStarts: true }
    : { mode: "five", width: 35, height: 25, humanStarts: true };
}

export function App() {
  const initial = defaultSetup();
  // The last choices are remembered, so the options screen shows them again.
  const [last, setLast] = createSignal<GameSetup>(initial);
  const [active, setActive] = createSignal<GameSetup | undefined>({ ...initial }); // start playing immediately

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
