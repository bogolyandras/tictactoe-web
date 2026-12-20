import type { Game } from "./game.ts";
import { strings } from "./strings.ts";

export function Toolbar(props: { game: Game }) {
  let about!: HTMLDialogElement;
  return (
    <header class="toolbar">
      <button class="primary" type="button" onClick={() => props.game.newGame()}>{strings.newGame}</button>
      <label>
        <input
          type="checkbox"
          checked={props.game.humanStarts()}
          onChange={(e) => props.game.setHumanStarts(e.currentTarget.checked)}
        />
        {strings.iStart}
      </label>
      <button type="button" class="spacer" onClick={() => about.showModal()}>{strings.about}</button>
      <dialog ref={about} aria-labelledby="about-title">
        <h2 id="about-title">{strings.title}</h2>
        <p>{strings.aboutText}</p>
        <form method="dialog">
          <button class="primary">{strings.close}</button>
        </form>
      </dialog>
    </header>
  );
}
