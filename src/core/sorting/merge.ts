import type { SortEvent } from '../events'

export const mergePseudocode = [
  'mergeSort(lo, hi):',
  '  if hi - lo < 1: return',
  '  mid = (lo + hi) / 2',
  '  mergeSort(lo, mid); mergeSort(mid+1, hi)',
  '  compare the heads of both halves',
  '  write the smaller one to a[k]',
]

export function* mergeSort(a: number[]): Generator<SortEvent, void, void> {
  yield* sortRange(a, 0, a.length - 1)
  for (let k = 0; k < a.length; k++) yield { t: 'sorted', i: k }
}

function* sortRange(a: number[], lo: number, hi: number): Generator<SortEvent, void, void> {
  if (hi - lo < 1) return
  const mid = Math.floor((lo + hi) / 2)
  yield* sortRange(a, lo, mid)
  yield* sortRange(a, mid + 1, hi)
  const left = a.slice(lo, mid + 1)
  const right = a.slice(mid + 1, hi + 1)
  let i = 0
  let j = 0
  let k = lo
  while (i < left.length && j < right.length) {
    yield { t: 'compare', i: lo + i, j: mid + 1 + j, line: 4 }
    const value = left[i] <= right[j] ? left[i++] : right[j++]
    a[k] = value
    yield { t: 'set', i: k++, value, line: 5 }
  }
  while (i < left.length) {
    a[k] = left[i++]
    yield { t: 'set', i: k, value: a[k], line: 5 }
    k++
  }
  while (j < right.length) {
    a[k] = right[j++]
    yield { t: 'set', i: k, value: a[k], line: 5 }
    k++
  }
}
