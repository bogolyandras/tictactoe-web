# tictactoe-web

Web port of the desktop Gomoku-style Tic-Tac-Toe (5 in a row, 35 x 25 board): Bun + TypeScript + SolidJS 2.

Spec: `tictactoe-desktop/docs/WEB_PORT.md`.

## Status

- Phase 1 (done): project scaffold and the pure TypeScript core in `src/core` (grid, win lines, board, heuristic AI, game model, grid cursor) with `bun test`.
- Phase 2 (written, awaiting browser check): UI in `src/ui` (CSS grid board, signal bridge, dialogs, toolbar, keyboard).

## Commands

```
bun install
bun test          # core unit tests
bun run typecheck # app + DOM-free core
bun run build     # production bundle into dist/
bun run dev       # dev server (unverified with Solid 2, see the spec)
```
