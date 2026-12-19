import type { SortEvent } from '../events'

export const quickPseudocode = [
  'quickSort(lo, hi):',
  '  if lo >= hi: return',
  '  pivot = a[hi]; i = lo',
  '  for j = lo .. hi-1',
  '    if a[j] < pivot: swap(a[i], a[j]); i++',
  '  swap(a[i], a[hi])  // pivot na miejscu',
  '  quickSort(lo, i-1); quickSort(i+1, hi)',
]

/** Quicksort ze schematem podziału Lomuto (pivot = ostatni element). */
export function* quickSort(a: number[]): Generator<SortEvent, void, void> {
  yield* sortRange(a, 0, a.length - 1)
}

function* sortRange(a: number[], lo: number, hi: number): Generator<SortEvent, void, void> {
  if (lo > hi) return
  if (lo === hi) {
    yield { t: 'sorted', i: lo }
    return
  }
  const pivot = a[hi]
  let i = lo
  for (let j = lo; j < hi; j++) {
    yield { t: 'compare', i: j, j: hi, line: 4 }
    if (a[j] < pivot) {
      if (i !== j) {
        ;[a[i], a[j]] = [a[j], a[i]]
        yield { t: 'swap', i, j, line: 4 }
      }
      i++
    }
  }
  if (i !== hi) {
    ;[a[i], a[hi]] = [a[hi], a[i]]
    yield { t: 'swap', i, j: hi, line: 5 }
  }
  yield { t: 'sorted', i }
  yield* sortRange(a, lo, i - 1)
  yield* sortRange(a, i + 1, hi)
}
