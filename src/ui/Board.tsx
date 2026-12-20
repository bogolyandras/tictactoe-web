import { For, onCleanup, onSettled } from "solid-js";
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

  const focusCell = (i: number) => el.querySelector<HTMLElement>(`[data-index="${i}"]`)?.focus();

  // Window-level, so arrows work without a prior click (focus is on <body> after load, after a new game
  // and after a dialog closes). Form fields and dialogs keep their own arrow-key behavior.
  const onKeyDown = (e: KeyboardEvent) => {
    const d = ARROWS[e.key];
    if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const t = e.target as Element | null;
    if (t?.closest("input, select, textarea, dialog")) return;
    e.preventDefault();
    el.dataset.input = "keyboard"; // suppresses :hover styling until the mouse really moves
    const focused = el.contains(document.activeElement);
    // First press with focus elsewhere only returns focus to the cursor cell.
    focusCell(focused ? props.game.moveCursor(d[0], d[1]) : props.game.cursorIndex());
  };

  // Only a real pointer movement re-enables hover; layout changes under a still mouse can fire synthetic events.
  let lastX = -1;
  let lastY = -1;
  const onMouseMove = (e: MouseEvent) => {
    if (e.screenX === lastX && e.screenY === lastY) return;
    lastX = e.screenX;
    lastY = e.screenY;
    delete el.dataset.input;
  };

  onSettled(() => {
    focusCell(props.game.cursorIndex());
    window.addEventListener("keydown", onKeyDown);
  });
  onCleanup(() => window.removeEventListener("keydown", onKeyDown));

  return (
    <div
      ref={el}
      class="board"
      role="group"
      aria-label={strings.boardLabel}
      style={{ "--cols": props.game.width, "--rows": props.game.height }}
      onClick={onClick}
      onMouseMove={onMouseMove}
    >
      <For each={indexes}>{(i) => <Cell game={props.game} index={i} />}</For>
    </div>
  );
}
