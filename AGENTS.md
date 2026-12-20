# AGENTS.md

Web port of the desktop Gomoku-style Tic-Tac-Toe (5 in a row, 35 x 25, human = O, AI = X). Bun + TypeScript + SolidJS **2.x** (not 1.x: `classList`, `createSelector` and `batch` are gone; `render` comes from `@solidjs/web`).

The spec is `C:\Users\andras\Projects\tictactoe-desktop\docs\WEB_PORT.md` (sibling repo). Its Solid snippets were partly written from the 1.x API, so check them against the 2.0 docs before copying. Desktop source of truth: `core/src/` (logic) and `qt6/src/boardpainter.cxx` (look).

## Commands

```
bun install
bun test                              # all tests
bun test src/core/board.test.ts       # one file
bun test -t "win horizontal"          # by test name
bun run typecheck                     # tsc on the app AND on src/core with no DOM lib
bun run build                         # Bun.build -> dist/ (production Solid build)
bun run dev                           # bun ./index.html; unverified with Solid 2, no component HMR
```

## Architecture

Status: phases 1 and 2 are written (core with tests; `src/ui` Board/Cell, `game.ts` signal bridge, dialogs, toolbar, arrow-key roving focus). Phase 2 typechecks and builds but has **not been checked in a browser yet**.

- **`src/core` is pure TS with no DOM or Solid imports**, enforced by `tsconfig.core.json` (`lib: ["ESNext"]`). The UI must never keep its own copy of the game or mutate the board.
- Information moves only as `Move`s, and `GameModel` is the **only** code connecting `Board` (rules) and `Ai`. The `Ai` keeps its own representation and never receives the `Board`; its `play()` applies its own move to itself, so the caller must place exactly that move.
- `GameModel` stays a mutable class outside any Solid store. The planned bridge is one "dirty" signal per cell (`createSignal<void>(undefined, { equals: false })`), where cells re-read `board.cellAt(i)`. Do not wrap the board in `createStore`.
- Expected failures use `Result<T, E>` (`core/result.ts`), not exceptions. Throw only for broken invariants. Rejected human moves (`isRejectedHumanMove`) are ignored silently; AI faults lock the model until `newGame()`.
- Cells are indexed row-major (`y * width + x`).

## Behavior that is easy to break

- `HeuristicAi` iterates column-major (x outer, y inner) and breaks ties among equal-best cells uniformly at random (reservoir sampling), like the desktop AI. The RNG is injectable (`new HeuristicAi(rng)`, default `Math.random`); tests pin it (`() => 0` picks the last tied cell, i.e. (30,20) on an empty board). Parity fixtures must pin the RNG.
- A winning human move gets no AI reply; neither does a drawing move. The board's first move may be either mark (this is how the AI opens).
- UI rules from the spec: delegate clicks on the board (no per-cell handlers), use `aria-disabled` rather than `disabled` on cells (keeps roving tabindex focus), show the outcome dialog after the DOM flush, and don't destructure props.

## Build notes

Solid 2 compiles through `solid-plugin.ts` (`@solidjs/compiler` `transformAsync`), registered in `bunfig.toml` for the dev server and passed to `Bun.build` in `build.ts`. The `process.env.NODE_ENV` define in `build.ts` is required, or Bun bundles Solid's dev build. Do not use `bun-plugin-solid` or `@dschz/bun-plugin-solid` (they depend on the nonexistent `babel-preset-solid` 2.x). If the dev server misbehaves, the documented fallback is Vite + `@solidjs/vite-plugin`.

Not done yet: AI parity fixtures from the desktop C++ build (replay a fixed move list and compare replies).
