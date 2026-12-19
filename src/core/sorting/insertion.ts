import type { SortEvent } from '../events'

export const insertionPseudocode = [
  'for i = 1 .. n-1',
  '  j = i',
  '  while j > 0 and a[j-1] > a[j]',
  '    swap(a[j-1], a[j])',
  '    j = j - 1',
]

export function* insertionSort(a: number[]): Generator<SortEvent, void, void> {
  const n = a.length
  for (let i = 1; i < n; i++) {
    let j = i
    while (j > 0) {
      yield { t: 'compare', i: j - 1, j, line: 2 }
      if (a[j - 1] <= a[j]) break
      ;[a[j - 1], a[j]] = [a[j], a[j - 1]]
      yield { t: 'swap', i: j - 1, j, line: 3 }
      j--
    }
  }
  for (let k = 0; k < n; k++) yield { t: 'sorted', i: k }
}
