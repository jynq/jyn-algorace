import { createRng } from '../rng'
import { EMPTY, MUD, WALL, type Board } from './board'
import { bfs } from './search'

export type MapKind = 'maze' | 'mud' | 'scatter' | 'empty'
export type GridSize = 's' | 'm' | 'l'

export const MAP_KINDS: { id: MapKind; label: string }[] = [
  { id: 'maze', label: 'Labirynt' },
  { id: 'mud', label: 'Bagna' },
  { id: 'scatter', label: 'Losowe ściany' },
  { id: 'empty', label: 'Pusta' },
]

/** Wymiary są nieparzyste, bo korytarze labiryntu leżą na nieparzystych polach. */
export const GRID_SIZES: { id: GridSize; label: string; cols: number; rows: number }[] = [
  { id: 's', label: 'Mała (21 × 13)', cols: 21, rows: 13 },
  { id: 'm', label: 'Średnia (35 × 21)', cols: 35, rows: 21 },
  { id: 'l', label: 'Duża (55 × 33)', cols: 55, rows: 33 },
]

export function gridDimensions(size: GridSize): { cols: number; rows: number } {
  const { cols, rows } = GRID_SIZES.find((s) => s.id === size)!
  return { cols, rows }
}

/** Labirynt metodą drążenia z powrotami, z kilkoma dodatkowymi przejściami, żeby dróg było więcej niż jedna. */
function carveMaze(cells: Uint8Array, cols: number, rows: number, rng: () => number): void {
  cells.fill(WALL)
  const first = cols + 1
  cells[first] = EMPTY
  const stack = [first]
  while (stack.length > 0) {
    const cell = stack[stack.length - 1]
    const x = cell % cols
    const y = Math.floor(cell / cols)
    const steps = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ].filter(([dx, dy]) => {
      const nx = x + dx
      const ny = y + dy
      return nx > 0 && ny > 0 && nx < cols - 1 && ny < rows - 1 && cells[ny * cols + nx] === WALL
    })
    if (steps.length === 0) {
      stack.pop()
      continue
    }
    const [dx, dy] = steps[Math.floor(rng() * steps.length)]
    const next = cell + dy * cols + dx
    cells[cell + (dy / 2) * cols + dx / 2] = EMPTY
    cells[next] = EMPTY
    stack.push(next)
  }
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const betweenCorridors = (x % 2 === 1) !== (y % 2 === 1)
      if (betweenCorridors && rng() < 0.08) cells[y * cols + x] = EMPTY
    }
  }
}

function addMud(cells: Uint8Array, cols: number, rows: number, rng: () => number): void {
  const pools = Math.round((cols * rows) / 60)
  for (let k = 0; k < pools; k++) {
    const cx = rng() * cols
    const cy = rng() * rows
    const radius = 1.5 + rng() * (rows / 8)
    for (let c = 0; c < cells.length; c++) {
      if (Math.hypot((c % cols) - cx, Math.floor(c / cols) - cy) <= radius) cells[c] = MUD
    }
  }
}

function addWalls(cells: Uint8Array, share: number, rng: () => number): void {
  for (let c = 0; c < cells.length; c++) if (rng() < share) cells[c] = WALL
}

function isPassable(board: Board): boolean {
  const run = bfs(board)
  for (;;) {
    const step = run.next()
    if (step.done) return step.value !== null
  }
}

/** Generuje mapę, którą zawsze da się przejść. Wynik zależy tylko od (kind, size, seed). */
export function generateBoard(kind: MapKind, size: GridSize, seed: number): Board {
  const { cols, rows } = gridDimensions(size)
  const rng = createRng(seed)
  const middle = Math.floor(rows / 2) * cols
  const [start, goal] = {
    maze: [cols + 1, (rows - 2) * cols + cols - 2],
    mud: [middle + 1, middle + cols - 2],
    scatter: [middle + 1, middle + cols - 2],
    empty: [middle + Math.floor(cols / 4), middle + cols - 1 - Math.floor(cols / 4)],
  }[kind]

  for (let attempt = 0; attempt < 50; attempt++) {
    const cells = new Uint8Array(cols * rows)
    if (kind === 'maze') carveMaze(cells, cols, rows, rng)
    if (kind === 'mud') {
      addMud(cells, cols, rows, rng)
      addWalls(cells, 0.08, rng)
    }
    if (kind === 'scatter') addWalls(cells, 0.28, rng)
    cells[start] = EMPTY
    cells[goal] = EMPTY
    const board = { cols, rows, cells, start, goal }
    if (isPassable(board)) return board
  }
  return { cols, rows, cells: new Uint8Array(cols * rows), start, goal }
}
