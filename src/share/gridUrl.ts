import { EMPTY, MUD, type Board } from '../core/grid/board'
import { generateBoard, GRID_SIZES, gridDimensions, MAP_KINDS, type GridSize, type MapKind } from '../core/grid/maps'
import { PATH_ALGORITHMS } from '../core/grid/registry'

export interface GridConfig {
  algorithms: string[]
  map: MapKind
  size: GridSize
  seed: number
  board: Board
  /** Czy mapę zmieniono ręcznie. Wtedy link musi zawierać wszystkie pola, a nie tylko ziarno. */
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

/** Pakuje pola po 2 bity, a bajty zapisuje w base64 bezpiecznym dla URL. */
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
  // Pole spoza mapy daje undefined, więc ten warunek odrzuca też złe indeksy.
  if (!cells || start === goal || cells[start] !== EMPTY || cells[goal] !== EMPTY) return null
  return { cols, rows, cells, start, goal }
}

/** Czyta ustawienia siatki albo zwraca null, jeśli link nie dotyczy siatki. */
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
