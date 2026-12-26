import type { SortEvent } from '../events'

export const quickPseudocode = [
  'quickSort(lo, hi):',
  '  if lo >= hi: return',
  '  pivot = a[hi]; i = lo',
  '  for j = lo .. hi-1',
  '    if a[j] < pivot: swap(a[i], a[j]); i++',
  '  swap(a[i], a[hi])  // pivot in place',
  '  quickSort(lo, i-1); quickSort(i+1, hi)',
]

export function* quickSort(a: number[]): Generator<SortEvent, void, void> {
  // Explicit stack: on sorted data nested yield* goes n levels deep and every event passes through all of them.
  const ranges: [number, number][] = [[0, a.length - 1]]
  for (let range = ranges.pop(); range; range = ranges.pop()) {
    const [lo, hi] = range
    if (lo > hi) continue
    if (lo === hi) {
      yield { t: 'sorted', i: lo }
      continue
    }
    const pivotIndex = yield* partition(a, lo, hi)
    yield { t: 'sorted', i: pivotIndex }
    ranges.push([pivotIndex + 1, hi], [lo, pivotIndex - 1])
  }
}

function* partition(a: number[], lo: number, hi: number): Generator<SortEvent, number, void> {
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
  return i
}
