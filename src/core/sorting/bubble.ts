import type { SortEvent } from '../events'

export const bubblePseudocode = [
  'for i = 0 .. n-1',
  '  swapped = false',
  '  for j = 0 .. n-i-2',
  '    if a[j] > a[j+1]',
  '      swap(a[j], a[j+1]); swapped = true',
  '  a[n-i-1] is in its final place',
  '  if not swapped: break',
]

export function* bubbleSort(a: number[]): Generator<SortEvent, void, void> {
  const n = a.length
  for (let i = 0; i < n; i++) {
    let swapped = false
    for (let j = 0; j < n - i - 1; j++) {
      yield { t: 'compare', i: j, j: j + 1, line: 3 }
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        swapped = true
        yield { t: 'swap', i: j, j: j + 1, line: 4 }
      }
    }
    yield { t: 'sorted', i: n - i - 1 }
    if (!swapped) {
      for (let k = 0; k < n - i - 1; k++) yield { t: 'sorted', i: k }
      return
    }
  }
}
