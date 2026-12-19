/** Zdarzenia emitowane przez algorytmy sortowania. Każde niesie numer linii pseudokodu. */
export type SortEvent =
  | { t: 'compare'; i: number; j: number; line: number }
  | { t: 'swap'; i: number; j: number; line: number }
  | { t: 'set'; i: number; value: number; line: number }
  | { t: 'sorted'; i: number }

/** Algorytm sortowania: generator, który sortuje tablicę w miejscu i opisuje każdy krok. */
export type SortAlgorithm = (arr: number[]) => Generator<SortEvent, void, void>
