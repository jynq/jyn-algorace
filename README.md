# Algorace

**English** | [Polski](README.pl.md)

Visualizer of sorting and pathfinding algorithms with Canvas animations, a two-way timeline, live pseudocode and links that replay the exact same run.

**Demo:** https://jynq.github.io/jyn-algorace/

## Features

- Bubble, Insertion, Selection, Merge, Quick and Heap sort; races of 2–4 algorithms on the same data
- A*, Dijkstra and BFS on an editable map with walls, mud and a maze generator
- Data patterns, speed control, stepping back and forth, operation counters
- The whole configuration is kept in the URL
- Polish and English interface, light and dark theme

## Installation

Requires Node.js 22.12 or newer.

```bash
git clone https://github.com/jynq/jyn-algorace.git
cd jyn-algorace
npm install
npm run dev
```

## Checks and build

```bash
npm test
npm run typecheck
npm run build
```

## Architecture

| Path | Contents |
| --- | --- |
| `src/core` | Algorithms as event generators and seeded data, no DOM |
| `src/engine` | Traces with snapshots, race and player clock |
| `src/view` | Canvas renderers |
| `src/ui` | React and Zustand |
| `src/share` | Configuration in the URL |
| `src/i18n` | Polish and English texts |

To add an algorithm, create a generator in `src/core/sorting` and register it in `src/core/registry.ts`. Pushes to `main` are published to GitHub Pages.
