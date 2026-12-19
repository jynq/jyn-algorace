import type { SortAlgorithm } from './events'
import { bubblePseudocode, bubbleSort } from './sorting/bubble'
import { heapPseudocode, heapSort } from './sorting/heap'
import { insertionPseudocode, insertionSort } from './sorting/insertion'
import { mergePseudocode, mergeSort } from './sorting/merge'
import { quickPseudocode, quickSort } from './sorting/quick'
import { selectionPseudocode, selectionSort } from './sorting/selection'

export interface SortAlgorithmInfo {
  id: string
  name: string
  complexity: string
  description: string
  pseudocode: string[]
  run: SortAlgorithm
}

export const SORT_ALGORITHMS: SortAlgorithmInfo[] = [
  {
    id: 'bubble',
    name: 'Bubble sort',
    complexity: 'O(n²)',
    description: 'Porównuje sąsiadów i przepycha największy element na koniec w każdym przejściu.',
    pseudocode: bubblePseudocode,
    run: bubbleSort,
  },
  {
    id: 'insertion',
    name: 'Insertion sort',
    complexity: 'O(n²)',
    description: 'Wstawia kolejne elementy na właściwe miejsce w posortowanym prefiksie. Szybki dla prawie posortowanych danych.',
    pseudocode: insertionPseudocode,
    run: insertionSort,
  },
  {
    id: 'selection',
    name: 'Selection sort',
    complexity: 'O(n²)',
    description: 'Szuka minimum w nieposortowanej części i stawia je na początku. Zawsze tyle samo porównań.',
    pseudocode: selectionPseudocode,
    run: selectionSort,
  },
  {
    id: 'merge',
    name: 'Merge sort',
    complexity: 'O(n log n)',
    description: 'Dzieli tablicę na połówki, sortuje je rekurencyjnie i scala. Stabilny.',
    pseudocode: mergePseudocode,
    run: mergeSort,
  },
  {
    id: 'quick',
    name: 'Quick sort',
    complexity: 'O(n log n) średnio',
    description: 'Dzieli tablicę wokół pivota (Lomuto). Na posortowanych danych spada do O(n²).',
    pseudocode: quickPseudocode,
    run: quickSort,
  },
  {
    id: 'heap',
    name: 'Heap sort',
    complexity: 'O(n log n)',
    description: 'Buduje kopiec max i wielokrotnie przenosi jego szczyt na koniec tablicy.',
    pseudocode: heapPseudocode,
    run: heapSort,
  },
]

export function getSortAlgorithm(id: string): SortAlgorithmInfo {
  const found = SORT_ALGORITHMS.find((a) => a.id === id)
  if (!found) throw new Error(`Nieznany algorytm: ${id}`)
  return found
}
