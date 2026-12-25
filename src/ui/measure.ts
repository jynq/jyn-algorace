import type { SortAlgorithm } from '../core/events'

/**
 * Measures the actual running time of an algorithm on the data, without animation.
 * Repeats the run until it collects about 20 ms and returns the average per run.
 * The result includes generator overhead (yield) but is comparable between algorithms.
 */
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
