import { Show } from "solid-js";
import type { Game } from "./game.ts";
import { strings } from "./strings.ts";

export function Cell(props: { game: Game; index: number }) {
  const label = () => {
    const p = props.game.grid.position(props.index);
    return strings.cellLabel(p.x, p.y, props.game.cellAt(props.index));
  };
  return (
    <button
      type="button"
      data-index={props.index}
      class={["cell", { win: props.game.isWinning(props.index), last: props.game.isLast(props.index) }]}
      aria-label={label()}
      aria-disabled={props.game.isDisabled(props.index) ? "true" : "false"}
      tabindex={props.game.isCursor(props.index) ? 0 : -1}
    >
      <Show when={props.game.cellAt(props.index) === "naught"}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="33.5" fill="none" stroke="var(--naught)" stroke-width="9" />
        </svg>
      </Show>
      <Show when={props.game.cellAt(props.index) === "cross"}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path d="M12 12 L88 88 M12 88 L88 12" stroke="var(--cross)" stroke-width="9" stroke-linecap="round" fill="none" />
        </svg>
      </Show>
    </button>
  );
}
