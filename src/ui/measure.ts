import type { SortAlgorithm } from '../core/events'

/**
 * Mierzy rzeczywisty czas działania algorytmu na danych, bez animacji.
 * Powtarza przebieg, aż uzbiera ok. 20 ms, i zwraca średnią na jeden przebieg.
 * Wynik zawiera narzut generatora (yield), ale jest porównywalny między algorytmami.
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
