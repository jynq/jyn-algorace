import type { SortEvent } from '../events'

export const selectionPseudocode = [
  'for i = 0 .. n-2',
  '  min = i',
  '  for j = i+1 .. n-1',
  '    if a[j] < a[min]: min = j',
  '  swap(a[i], a[min])',
  '  a[i] is in its final place',
]

export function* selectionSort(a: number[]): Generator<SortEvent, void, void> {
  const n = a.length
  for (let i = 0; i < n - 1; i++) {
    let min = i
    for (let j = i + 1; j < n; j++) {
      yield { t: 'compare', i: j, j: min, line: 3 }
      if (a[j] < a[min]) min = j
    }
    if (min !== i) {
      ;[a[i], a[min]] = [a[min], a[i]]
      yield { t: 'swap', i, j: min, line: 4 }
    }
    yield { t: 'sorted', i }
  }
  if (n > 0) yield { t: 'sorted', i: n - 1 }
}
