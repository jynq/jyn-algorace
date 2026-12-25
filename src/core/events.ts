export type SortEvent =
  | { t: 'compare'; i: number; j: number; line: number }
  | { t: 'swap'; i: number; j: number; line: number }
  | { t: 'set'; i: number; value: number; line: number }
  | { t: 'sorted'; i: number }

export type SortAlgorithm = (arr: number[]) => Generator<SortEvent, void, void>
