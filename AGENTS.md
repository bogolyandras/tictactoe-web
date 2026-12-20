# AGENTS.md

Web port of the desktop Gomoku-style Tic-Tac-Toe (human = O, AI = X) with three game modes: 3 in a row (fixed 3 x 3), 4 in a row (sides 4..50, default 15 x 15) and 5 in a row (sides 5..50, default 35 x 25). Bun + TypeScript + SolidJS **2.x** (not 1.x: `classList`, `createSelector` and `batch` are gone; `render` comes from `@solidjs/web`).

The spec is `C:\Users\andras\Projects\tictactoe-desktop\docs\WEB_PORT.md` (sibling repo). Its Solid snippets were partly written from the 1.x API, so check them against the 2.0 docs before copying. Desktop source of truth: `core/src/` (logic) and `qt6/src/boardpainter.cxx` (look).

## Commands

```
bun install
bun test                              # all tests
bun test src/core/board.test.ts       # one file
bun test -t "win horizontal"          # by test name
bun run typecheck                     # tsc on the app AND on src/core with no DOM lib
bun run build                         # Bun.build -> dist/ (production Solid build)
bun run dev                           # bun ./index.html; no component HMR
```

## Architecture

Status: core (with tests), game modes and the Solid UI are done and have been checked in a browser: Board/Cell, `game.ts` signal bridge, start screen, dialogs, toolbar, arrow-key roving focus.

## Game modes

- Rules live in `core/gamerules.ts` (`GameRules {width,height,winLength}`, `validate`, side limit `MAX_BOARD_SIDE = 50`, win length 3..5). `core/gamesetup.ts` holds the UI-facing `GameSetup {mode,width,height,humanStarts}`; `rules(setup)` clamps and never throws.
- A `GameModel` is built for one `GameRules` and never reconfigured: a new mode or size means a new `GameModel` (`new GameModel(rules, ai?)`, which throws on invalid rules). `WinLines` and `HeuristicAi` take the win length at runtime.
- UI flow (`ui/App.tsx`): the app starts a game immediately, without the start screen. Viewport <= 700px wide (`defaultSetup()`, checked once at load) gets 3 x 3; anything wider gets 5 in a row on 35 x 25. "New game" (toolbar and dialogs) opens the start screen (`StartScreen.tsx`), which remembers the last setup. Starting creates a fresh `Playing` component (keyed `<Show>`) and thus a new model; if the human does not start, the AI opens.

- **`src/core` is pure TS with no DOM or Solid imports**, enforced by `tsconfig.core.json` (`lib: ["ESNext"]`). The UI must never keep its own copy of the game or mutate the board.
- Information moves only as `Move`s, and `GameModel` is the **only** code connecting `Board` (rules) and `Ai`. The `Ai` keeps its own representation and never receives the `Board`; its `play()` applies its own move to itself, so the caller must place exactly that move.
- `GameModel` stays a mutable class outside any Solid store. The planned bridge is one "dirty" signal per cell (`createSignal<void>(undefined, { equals: false })`), where cells re-read `board.cellAt(i)`. Do not wrap the board in `createStore`.
- Expected failures use `Result<T, E>` (`core/result.ts`), not exceptions. Throw only for broken invariants. Rejected human moves (`isRejectedHumanMove`) are ignored silently; AI faults lock the model until `newGame()`.
- Cells are indexed row-major (`y * width + x`).

## Keyboard navigation

- Roving tabindex: only the cursor cell (`GridCursor`, starts at the board centre) has `tabindex=0`. Enter/Space use the native button click, which goes to the delegated board `onClick`.
- `Board` focuses the cursor cell on mount (`onSettled`; Solid 2 has no `onMount`), so every new game is keyboard-ready without a click.
- Arrow keys are handled on `window`, not on the board element, because focus is on `<body>` after load and after dialogs close. Events from `input/select/textarea/dialog` are ignored. If focus is outside the board, the first arrow press only returns focus to the cursor cell; later presses move it. `game.cursorIndex()` is an untracked read for this.
- Keyboard mode: an arrow press sets `data-input="keyboard"` on `.board`, and `theme.css` applies the `:hover` style only when it is absent. A real `mousemove` (screenX/Y changed) removes it. Clicks do not set it.

## Behavior that is easy to break

- `HeuristicAi` iterates column-major (x outer, y inner) and breaks ties among equal-best cells uniformly at random (reservoir sampling), like the desktop AI. The RNG is injectable (`new HeuristicAi(rng)`, default `Math.random`); tests pin it (`() => 0` picks the last tied cell, i.e. (30,20) on an empty board). Parity fixtures must pin the RNG.
- A winning human move gets no AI reply; neither does a drawing move. The board's first move may be either mark (this is how the AI opens).
- UI rules from the spec: delegate clicks on the board (no per-cell handlers), use `aria-disabled` rather than `disabled` on cells (keeps roving tabindex focus), show the outcome dialog after the DOM flush, and don't destructure props.

## Build notes

Solid 2 compiles through `solid-plugin.ts` (`@solidjs/compiler` `transformAsync`), registered in `bunfig.toml` for the dev server and passed to `Bun.build` in `build.ts`. The `process.env.NODE_ENV` define in `build.ts` is required, or Bun bundles Solid's dev build. Do not use `bun-plugin-solid` or `@dschz/bun-plugin-solid` (they depend on the nonexistent `babel-preset-solid` 2.x). If the dev server misbehaves, the documented fallback is Vite + `@solidjs/vite-plugin`.

Not done yet: AI parity fixtures from the desktop C++ build (replay a fixed move list and compare replies).
