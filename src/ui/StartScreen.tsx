import { createSignal, Show } from "solid-js";
import { rules, sideRange, withMode, type GameMode, type GameSetup } from "../core/gamesetup.ts";
import { strings } from "./strings.ts";

const MODES: readonly GameMode[] = ["three", "four", "five"];

/** A plain form: native controls give keyboard and screen-reader support. */
export function StartScreen(props: { initial: GameSetup; onStart: (setup: GameSetup) => void }) {
  const initial = props.initial;
  const [mode, setMode] = createSignal<GameMode>(initial.mode);
  // Changing the mode resets the size to that mode's default; the number inputs remount with it.
  const sizeFor = (m: GameMode) => (m === initial.mode ? initial : withMode(initial, m));

  const onSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    const raw: GameSetup = {
      mode: mode(),
      width: field("width").valueAsNumber,
      height: field("height").valueAsNumber,
      humanStarts: field("humanStarts").checked,
    };
    const r = rules(raw); // clamps; never throws
    props.onStart({ ...raw, width: r.width, height: r.height });
  };

  return (
    <form class="start" onSubmit={onSubmit}>
      <fieldset>
        <legend>{strings.modeLegend}</legend>
        {MODES.map((m) => (
          <label>
            <input type="radio" name="mode" value={m} checked={m === initial.mode} onChange={() => setMode(m)} />
            {strings.mode[m]}
          </label>
        ))}
        <Show when={mode()} keyed>
          {(m) => {
            const size = sizeFor(m);
            const range = sideRange(m);
            return (
              <>
                <label>
                  {strings.width}
                  <input type="number" name="width" min={range.min} max={range.max} step={1} value={size.width} disabled={m === "three"} />
                </label>
                <label>
                  {strings.height}
                  <input type="number" name="height" min={range.min} max={range.max} step={1} value={size.height} disabled={m === "three"} />
                </label>
                <p class="hint">{m === "three" ? strings.fixedBoardHint : strings.sideHint(range.min, range.max)}</p>
              </>
            );
          }}
        </Show>
      </fieldset>
      <label>
        <input type="checkbox" name="humanStarts" checked={initial.humanStarts} />
        {strings.iStart}
      </label>
      <button class="primary" type="submit">{strings.start}</button>
    </form>
  );
}
