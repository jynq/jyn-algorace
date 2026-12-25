import { createRng, shuffle } from './rng'

export type InputPattern = 'random' | 'sorted' | 'reversed' | 'nearlySorted' | 'fewUnique' | 'organ'

export const INPUT_PATTERNS: { id: InputPattern; label: string }[] = [
  { id: 'random', label: 'Losowe' },
  { id: 'sorted', label: 'Posortowane' },
  { id: 'reversed', label: 'Odwrócone' },
  { id: 'nearlySorted', label: 'Prawie posortowane' },
  { id: 'fewUnique', label: 'Mało unikalnych' },
  { id: 'organ', label: 'Organy' },
]

/** Generates n values in the range 1..n following a pattern. The result depends only on (pattern, n, seed). */
export function generateInput(pattern: InputPattern, n: number, seed: number): number[] {
  const rng = createRng(seed)
  const ascending = Array.from({ length: n }, (_, i) => i + 1)
  switch (pattern) {
    case 'random':
      return shuffle(ascending, rng)
    case 'sorted':
      return ascending
    case 'reversed':
      return ascending.reverse()
    case 'nearlySorted': {
      const swaps = Math.max(1, Math.floor(n / 20))
      for (let k = 0; k < swaps; k++) {
        const i = Math.floor(rng() * n)
        const j = Math.min(n - 1, i + 1 + Math.floor(rng() * 3))
        ;[ascending[i], ascending[j]] = [ascending[j], ascending[i]]
      }
      return ascending
    }
    case 'fewUnique': {
      const levels = 5
      return Array.from({ length: n }, () => Math.ceil(((Math.floor(rng() * levels) + 1) / levels) * n))
    }
    case 'organ':
      return Array.from({ length: n }, (_, i) => {
        const half = (n - 1) / 2
        return Math.max(1, Math.round(n - (Math.abs(i - half) / half) * (n - 1)))
      })
  }
}
