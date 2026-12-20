import { createEffect } from "solid-js";
import type { Game } from "./game.ts";
import { strings } from "./strings.ts";

/** Blocking: the model is faulted until a new game starts, so Escape does not close it. */
export function ErrorDialog(props: { game: Game; onNew: () => void }) {
  let dialog!: HTMLDialogElement;
  createEffect(
    () => props.game.error(),
    (e) => {
      if (e && !dialog.open) dialog.showModal();
    },
  );
  return (
    <dialog ref={dialog} aria-labelledby="error-title" onCancel={(e) => e.preventDefault()}>
      <h2 id="error-title">{strings.internalError}</h2>
      <p>{props.game.errorText()}</p>
      <form method="dialog">
        <button class="primary" onClick={() => props.onNew()}>{strings.newGame}</button>
      </form>
    </dialog>
  );
}
