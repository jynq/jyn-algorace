import type { InputPattern } from '../core/inputs'
import { INPUT_PATTERNS } from '../core/inputs'
import { SORT_ALGORITHMS } from '../core/registry'

export type Mode = 'single' | 'race'

export interface ShareableConfig {
  mode: Mode
  /** Algorytm w widoku pojedynczym. */
  algorithm: string
  /** Zawodnicy wyścigu, w kolejności torów. */
  racers: string[]
  pattern: InputPattern
  size: number
  seed: number
}

export const DEFAULT_CONFIG: ShareableConfig = {
  mode: 'single',
  algorithm: 'quick',
  racers: ['quick', 'merge', 'heap', 'bubble'],
  pattern: 'random',
  size: 80,
  seed: 42,
}

export const MIN_SIZE = 5
export const MAX_SIZE = 500
export const MIN_RACERS = 2
export const MAX_RACERS = 4

const isAlgorithm = (id: string | null) => SORT_ALGORITHMS.some((a) => a.id === id)

/** Czyta konfigurację z parametrów URL; błędne lub brakujące wartości zastępuje domyślnymi. */
export function parseConfig(search: string): ShareableConfig {
  const params = new URLSearchParams(search)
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
  }
}

export function serializeConfig(config: ShareableConfig): string {
  // Identyfikatory algorytmów są bezpieczne w URL, a URLSearchParams zamieniłby przecinki na %2C.
  const who = config.mode === 'race' ? `race=${config.racers.join(',')}` : `algo=${config.algorithm}`
  return `?${who}&data=${config.pattern}&n=${config.size}&seed=${config.seed}`
}

/** Dodaje lub usuwa zawodnika. Zmiana, która wyszłaby poza 2–4 zawodników, nic nie robi. */
export function toggleRacer(racers: string[], id: string): string[] {
  const next = racers.includes(id) ? racers.filter((r) => r !== id) : [...racers, id]
  return next.length < MIN_RACERS || next.length > MAX_RACERS ? racers : next
}
