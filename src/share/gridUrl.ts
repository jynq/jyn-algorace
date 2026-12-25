import { EMPTY, MUD, type Board } from '../core/grid/board'
import { generateBoard, GRID_SIZES, gridDimensions, MAP_KINDS, type GridSize, type MapKind } from '../core/grid/maps'
import { PATH_ALGORITHMS } from '../core/grid/registry'

export interface GridConfig {
  algorithms: string[]
  map: MapKind
  size: GridSize
  seed: number
  board: Board
  /** Whether the map was edited by hand. If so, the link must contain all cells, not just the seed. */
  edited: boolean
}

export const DEFAULT_GRID: GridConfig = {
  algorithms: PATH_ALGORITHMS.map((a) => a.id),
  map: 'mud',
  size: 'm',
  seed: 42,
  board: generateBoard('mud', 'm', 42),
  edited: false,
}

/** Packs cells into 2 bits each and writes the bytes as URL-safe base64. */
function encodeCells(cells: Uint8Array): string {
  const bytes = new Uint8Array(Math.ceil(cells.length / 4))
  cells.forEach((cell, i) => {
    bytes[i >> 2] |= cell << ((i & 3) * 2)
  })
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

function decodeCells(text: string, count: number): Uint8Array | null {
  let binary: string
  try {
    binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
  } catch {
    return null
  }
  if (binary.length !== Math.ceil(count / 4)) return null
  const cells = Uint8Array.from({ length: count }, (_, i) => (binary.charCodeAt(i >> 2) >> ((i & 3) * 2)) & 3)
  return cells.every((cell) => cell <= MUD) ? cells : null
}

function parseDrawnBoard(params: URLSearchParams, size: GridSize): Board | null {
  const { cols, rows } = gridDimensions(size)
  const cells = decodeCells(params.get('cells') ?? '', cols * rows)
  const start = Number(params.get('from') ?? NaN)
  const goal = Number(params.get('to') ?? NaN)
  // A cell outside the map gives undefined, so this condition also rejects bad indices.
  if (!cells || start === goal || cells[start] !== EMPTY || cells[goal] !== EMPTY) return null
  return { cols, rows, cells, start, goal }
}

/** Reads the grid settings, or returns null if the link is not about the grid. */
export function parseGrid(params: URLSearchParams): GridConfig | null {
  const requested = new Set(params.get('path')?.split(','))
  const algorithms = [...requested].filter((id) => PATH_ALGORITHMS.some((a) => a.id === id))
  if (algorithms.length === 0) return null
  const map = MAP_KINDS.find((m) => m.id === params.get('map'))?.id ?? DEFAULT_GRID.map
  const size = GRID_SIZES.find((s) => s.id === params.get('size'))?.id ?? DEFAULT_GRID.size
  const rawSeed = Number(params.get('seed') ?? NaN)
  const seed = Number.isInteger(rawSeed) && rawSeed >= 0 ? rawSeed : DEFAULT_GRID.seed
  const drawn = parseDrawnBoard(params, size)
  return { algorithms, map, size, seed, board: drawn ?? generateBoard(map, size, seed), edited: drawn !== null }
}

export function serializeGrid({ algorithms, map, size, seed, board, edited }: GridConfig): string {
  const base = `?path=${algorithms.join(',')}&map=${map}&size=${size}&seed=${seed}`
  return edited ? `${base}&from=${board.start}&to=${board.goal}&cells=${encodeCells(board.cells)}` : base
}
