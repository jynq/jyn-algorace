import type { InputPattern } from '../core/inputs'
import { INPUT_PATTERNS } from '../core/inputs'
import { SORT_ALGORITHMS } from '../core/registry'
import { DEFAULT_GRID, parseGrid, serializeGrid, type GridConfig } from './gridUrl'

export type Mode = 'single' | 'race' | 'grid'

export interface ShareableConfig {
  mode: Mode
  /** Algorithm in the single view. */
  algorithm: string
  /** Racers, in lane order. */
  racers: string[]
  pattern: InputPattern
  size: number
  seed: number
  grid: GridConfig
}

export const DEFAULT_CONFIG: ShareableConfig = {
  mode: 'single',
  algorithm: 'quick',
  racers: ['quick', 'merge', 'heap', 'bubble'],
  pattern: 'random',
  size: 80,
  seed: 42,
  grid: DEFAULT_GRID,
}

export const MIN_SIZE = 5
export const MAX_SIZE = 500
export const MIN_RACERS = 2
export const MAX_RACERS = 4

const isAlgorithm = (id: string | null) => SORT_ALGORITHMS.some((a) => a.id === id)

/** Reads the configuration from URL parameters; invalid or missing values fall back to defaults. */
export function parseConfig(search: string): ShareableConfig {
  const params = new URLSearchParams(search)
  // In a grid link `size` and `seed` describe the map, so sorting gets the default values.
  const grid = parseGrid(params)
  if (grid) return { ...DEFAULT_CONFIG, mode: 'grid', grid }

  const algorithm = params.get('algo')
  const pattern = params.get('data')
  const size = Number(params.get('n'))
  const seed = Number(params.get('seed') ?? NaN)
  const racers = [...new Set(params.get('race')?.split(','))].filter(isAlgorithm).slice(0, MAX_RACERS)
  const isRace = racers.length >= MIN_RACERS
  return {
    mode: isRace ? 'race' : 'single',
    algorithm: isAlgorithm(algorithm) ? algorithm! : DEFAULT_CONFIG.algorithm,
    racers: isRace ? racers : DEFAULT_CONFIG.racers,
    pattern: INPUT_PATTERNS.some((p) => p.id === pattern) ? (pattern as InputPattern) : DEFAULT_CONFIG.pattern,
    size: Number.isInteger(size) && size >= MIN_SIZE && size <= MAX_SIZE ? size : DEFAULT_CONFIG.size,
    seed: Number.isInteger(seed) && seed >= 0 ? seed : DEFAULT_CONFIG.seed,
    grid: DEFAULT_GRID,
  }
}

export function serializeConfig(config: ShareableConfig): string {
  if (config.mode === 'grid') return serializeGrid(config.grid)
  // Algorithm ids are URL-safe, and URLSearchParams would turn the commas into %2C.
  const who = config.mode === 'race' ? `race=${config.racers.join(',')}` : `algo=${config.algorithm}`
  return `?${who}&data=${config.pattern}&n=${config.size}&seed=${config.seed}`
}

/** Adds or removes an algorithm. A change that would leave the allowed count range does nothing. */
export function toggleRacer(racers: string[], id: string, min = MIN_RACERS): string[] {
  const next = racers.includes(id) ? racers.filter((r) => r !== id) : [...racers, id]
  return next.length < min || next.length > MAX_RACERS ? racers : next
}
