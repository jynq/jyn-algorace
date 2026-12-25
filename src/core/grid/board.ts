export const EMPTY = 0
export const WALL = 1
export const MUD = 2
export type Cell = typeof EMPTY | typeof WALL | typeof MUD

/** A map with cells numbered row by row: cell (x, y) has index y * cols + x. */
export interface Board {
  readonly cols: number
  readonly rows: number
  readonly cells: Uint8Array
  readonly start: number
  readonly goal: number
}

export const MUD_COST = 5

/** Cost of entering a cell. */
export function cellCost(board: Board, cell: number): number {
  return board.cells[cell] === MUD ? MUD_COST : 1
}

/** Neighbours of a cell in four directions, walls excluded. */
export function neighbors(board: Board, cell: number): number[] {
  const { cols, rows, cells } = board
  const x = cell % cols
  const y = Math.floor(cell / cols)
  const out: number[] = []
  if (x + 1 < cols && cells[cell + 1] !== WALL) out.push(cell + 1)
  if (y + 1 < rows && cells[cell + cols] !== WALL) out.push(cell + cols)
  if (x > 0 && cells[cell - 1] !== WALL) out.push(cell - 1)
  if (y > 0 && cells[cell - cols] !== WALL) out.push(cell - cols)
  return out
}

/** Returns a new map with the cell painted, or the same map if nothing changes. */
export function paintCell(board: Board, cell: number, kind: Cell): Board {
  if (cell === board.start || cell === board.goal || board.cells[cell] === kind) return board
  const cells = board.cells.slice()
  cells[cell] = kind
  return { ...board, cells }
}

/** Moves the start or the goal. The target cell becomes empty; it cannot be the other endpoint. */
export function moveEndpoint(board: Board, which: 'start' | 'goal', to: number): Board {
  if (to === board.start || to === board.goal) return board
  const cells = board.cells.slice()
  cells[to] = EMPTY
  return { ...board, cells, [which]: to }
}

/** Cells on the segment between two cells (Bresenham): a fast mouse move skips cells. */
export function lineCells(board: Board, from: number, to: number): number[] {
  const { cols } = board
  let x = from % cols
  let y = Math.floor(from / cols)
  const x1 = to % cols
  const y1 = Math.floor(to / cols)
  const dx = Math.abs(x1 - x)
  const dy = -Math.abs(y1 - y)
  const sx = x < x1 ? 1 : -1
  const sy = y < y1 ? 1 : -1
  let err = dx + dy
  const out = [from]
  while (x !== x1 || y !== y1) {
    const e2 = 2 * err
    if (e2 >= dy) {
      err += dy
      x += sx
    }
    if (e2 <= dx) {
      err += dx
      y += sy
    }
    out.push(y * cols + x)
  }
  return out
}
