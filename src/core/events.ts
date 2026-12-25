/** Events emitted by sorting algorithms. Each one carries a pseudocode line number. */
export type SortEvent =
  | { t: 'compare'; i: number; j: number; line: number }
  | { t: 'swap'; i: number; j: number; line: number }
  | { t: 'set'; i: number; value: number; line: number }
  | { t: 'sorted'; i: number }

/** A sorting algorithm: a generator that sorts the array in place and describes every step. */
export type SortAlgorithm = (arr: number[]) => Generator<SortEvent, void, void>
