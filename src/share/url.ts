import type { InputPattern } from '../core/inputs'
import { INPUT_PATTERNS } from '../core/inputs'
import { SORT_ALGORITHMS } from '../core/registry'

export interface ShareableConfig {
  algorithm: string
  pattern: InputPattern
  size: number
  seed: number
}

export const DEFAULT_CONFIG: ShareableConfig = { algorithm: 'quick', pattern: 'random', size: 80, seed: 42 }

export const MIN_SIZE = 5
export const MAX_SIZE = 500

/** Czyta konfigurację z parametrów URL; błędne lub brakujące wartości zastępuje domyślnymi. */
export function parseConfig(search: string): ShareableConfig {
  const params = new URLSearchParams(search)
  const algorithm = params.get('algo')
  const pattern = params.get('data')
  const size = Number(params.get('n'))
  const seed = Number(params.get('seed'))
  return {
    algorithm: SORT_ALGORITHMS.some((a) => a.id === algorithm) ? algorithm! : DEFAULT_CONFIG.algorithm,
    pattern: INPUT_PATTERNS.some((p) => p.id === pattern) ? (pattern as InputPattern) : DEFAULT_CONFIG.pattern,
    size: Number.isInteger(size) && size >= MIN_SIZE && size <= MAX_SIZE ? size : DEFAULT_CONFIG.size,
    seed: Number.isInteger(seed) && seed >= 0 ? seed : DEFAULT_CONFIG.seed,
  }
}

export function serializeConfig(config: ShareableConfig): string {
  const params = new URLSearchParams({
    algo: config.algorithm,
    data: config.pattern,
    n: String(config.size),
    seed: String(config.seed),
  })
  return `?${params.toString()}`
}
