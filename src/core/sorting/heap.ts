import type { SortEvent } from '../events'

export const heapPseudocode = [
  'for i = n/2-1 .. 0: siftDown(i)  // kopiec max',
  'for end = n-1 .. 1',
  '  swap(a[0], a[end])  // max na koniec',
  '  siftDown(0) w zakresie 0 .. end-1',
  'siftDown(i): porównaj z dziećmi',
  '  zamień z większym dzieckiem, idź niżej',
]

export function* heapSort(a: number[]): Generator<SortEvent, void, void> {
  const n = a.length
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) yield* siftDown(a, i, n)
  for (let end = n - 1; end > 0; end--) {
    ;[a[0], a[end]] = [a[end], a[0]]
    yield { t: 'swap', i: 0, j: end, line: 2 }
    yield { t: 'sorted', i: end }
    yield* siftDown(a, 0, end)
  }
  if (n > 0) yield { t: 'sorted', i: 0 }
}

function* siftDown(a: number[], start: number, size: number): Generator<SortEvent, void, void> {
  let root = start
  for (;;) {
    const left = 2 * root + 1
    if (left >= size) return
    let largest = root
    yield { t: 'compare', i: left, j: largest, line: 4 }
    if (a[left] > a[largest]) largest = left
    const right = left + 1
    if (right < size) {
      yield { t: 'compare', i: right, j: largest, line: 4 }
      if (a[right] > a[largest]) largest = right
    }
    if (largest === root) return
    ;[a[root], a[largest]] = [a[largest], a[root]]
    yield { t: 'swap', i: root, j: largest, line: 5 }
    root = largest
  }
}
