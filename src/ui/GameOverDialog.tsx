import { createEffect } from "solid-js";
import type { Game } from "./game.ts";
import { strings } from "./strings.ts";

const message = { humanWon: strings.won, humanLost: strings.lost, draw: strings.draw, none: "" } as const;

export function GameOverDialog(props: { game: Game; onNew: () => void }) {
  let dialog!: HTMLDialogElement;
  // The apply phase runs after the DOM update, so the final position is visible behind the dialog.
  createEffect(
    () => props.game.outcome(),
    (o) => {
      if (o !== "none" && !dialog.open) dialog.showModal();
    },
  );
  return (
    <dialog ref={dialog} aria-labelledby="gameover-title">
      <h2 id="gameover-title">{strings.gameOver}</h2>
      <p>{message[props.game.outcome()]}</p>
      <form method="dialog">
        <button class="primary" onClick={() => props.onNew()}>{strings.newGame}</button>
        <button>{strings.close}</button>
      </form>
    </dialog>
  );
}
