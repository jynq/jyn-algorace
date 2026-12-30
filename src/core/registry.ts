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
  bounds: { best: string; average: string; worst: string; memory: string }
  stable: boolean
  pseudocode: string[]
  run: SortAlgorithm
}

export const SORT_ALGORITHMS: SortAlgorithmInfo[] = [
  {
    id: 'bubble',
    name: 'Bubble sort',
    complexity: 'O(n²)',
    bounds: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', memory: 'O(1)' },
    stable: true,
    pseudocode: bubblePseudocode,
    run: bubbleSort,
  },
  {
    id: 'insertion',
    name: 'Insertion sort',
    complexity: 'O(n²)',
    bounds: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', memory: 'O(1)' },
    stable: true,
    pseudocode: insertionPseudocode,
    run: insertionSort,
  },
  {
    id: 'selection',
    name: 'Selection sort',
    complexity: 'O(n²)',
    bounds: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', memory: 'O(1)' },
    stable: false,
    pseudocode: selectionPseudocode,
    run: selectionSort,
  },
  {
    id: 'merge',
    name: 'Merge sort',
    complexity: 'O(n log n)',
    bounds: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', memory: 'O(n)' },
    stable: true,
    pseudocode: mergePseudocode,
    run: mergeSort,
  },
  {
    id: 'quick',
    name: 'Quick sort',
    complexity: 'O(n log n)',
    bounds: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', memory: 'O(log n)' },
    stable: false,
    pseudocode: quickPseudocode,
    run: quickSort,
  },
  {
    id: 'heap',
    name: 'Heap sort',
    complexity: 'O(n log n)',
    bounds: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', memory: 'O(1)' },
    stable: false,
    pseudocode: heapPseudocode,
    run: heapSort,
  },
]

export function getSortAlgorithm(id: string): SortAlgorithmInfo {
  const found = SORT_ALGORITHMS.find((a) => a.id === id)
  if (!found) throw new Error(`Unknown algorithm: ${id}`)
  return found
}
