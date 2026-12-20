import { For } from "solid-js";
import { Cell } from "./Cell.tsx";
import type { Game } from "./game.ts";
import { strings } from "./strings.ts";

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function Board(props: { game: Game }) {
  let el!: HTMLDivElement;
  const indexes = Array.from({ length: props.game.grid.cellCount }, (_, i) => i);

  const indexOf = (target: EventTarget | null): number | undefined => {
    const button = (target as Element | null)?.closest<HTMLElement>("[data-index]");
    return button ? Number(button.dataset.index) : undefined;
  };

  const onClick = (e: MouseEvent) => {
    const i = indexOf(e.target);
    if (i === undefined) return;
    const p = props.game.grid.position(i);
    props.game.setCursor(p);
    props.game.place(p);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const d = ARROWS[e.key];
    if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const i = props.game.moveCursor(d[0], d[1]);
    el.querySelector<HTMLElement>(`[data-index="${i}"]`)?.focus();
  };

  return (
    <div
      ref={el}
      class="board"
      role="group"
      aria-label={strings.boardLabel}
      style={{ "--cols": props.game.width, "--rows": props.game.height }}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <For each={indexes}>{(i) => <Cell game={props.game} index={i} />}</For>
    </div>
  );
}
