# AVL Tree Interactive Lab

A frontend-only React, TypeScript and Vite learning workspace. All application data is held in component memory; a reload starts a new session. There is no account, backend, or browser storage.

## Start

```bash
npm install
npm run dev
```

The other project scripts are `npm run build`, `npm run test`, and `npm run lint`.

## Current modules

- Overview live tree builder with accumulated, numbered operation and C++ traces
- Complete downloadable C++17 program generated from the exact insertion/deletion history, including left/right links and optional height, depth, balance-factor and traversal reports
- Compact Tree Builder tabs for Build, Insert, Delete, Search/Traverse and Rotations; duplicate Manual Builder and separate lab navigation have been consolidated
- Overview with quick sequence construction
- AVL/BST tree builder with value insertion and deletion, height/balance inspection, operation events, snapshots, undo and redo
- Search path and four traversal orders
- Four-case rotation walkthrough
- C++ syntax editor, honest no-execution boundary, and downloadable AVL insertion implementation
- Deterministic rotation challenge, structured lessons, complexity notes, and reference pages
- BST-versus-AVL side-by-side construction, path length and rotation comparison
- Node inspector with identity, parent and child links, depth, height, balance and subtree size
- Random, ascending and descending tree generation
- Local testing center with per-insertion invariant checks and deterministic 300-operation stress run
- Local SVG, text-summary and operation-history exports, plus print support
- Tree-analysis helpers for leaves, internal nodes, range, depth, average search path and separate BST validation

## Engine conventions

Empty subtree height is 0; a leaf height is 1. Balance factor is `height(left) - height(right)`. Duplicate keys are rejected. Tree operations and SVG layout use the local TypeScript engine; no code execution is claimed. The code editor is editing-only because no isolated WebAssembly C++ runtime is included.

## Verification status

Dependencies are installed. `npm test` (11/11 engine and generator tests), `npm run lint`, and `npm run build` pass. Browser checks confirmed sequential tree and code traces, full C++ source generation, optional depth and balance output, and consolidated Tree Builder tabs. The dev server runs at `http://127.0.0.1:5173/`.

## Expansion limits

This remains a partial expansion. Drag-and-drop or freehand node editing, manual parent-child rewiring, pan/zoom and a full animation timeline, sandboxed C++ compilation, recursion/pointer/memory debugger, broad challenge catalog and timed scoring, PNG export, command palette, and configurable multi-panel workspace layouts are not implemented. The C++ editor is editing-only; it does not claim execution. All application session state remains temporary React memory.
