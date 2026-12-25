import type { SortAlgorithm } from '../core/events'

/** Includes generator overhead (yield), so the result is only comparable between algorithms. */
export function measureSortMs(algorithm: SortAlgorithm, input: readonly number[]): number {
  const budgetMs = 20
  const maxRuns = 200
  let runs = 0
  const start = performance.now()
  let elapsed = 0
  do {
    const working = input.slice()
    for (const _ of algorithm(working)) void _
    runs++
    elapsed = performance.now() - start
  } while (elapsed < budgetMs && runs < maxRuns)
  return elapsed / runs
}
