import type { SortEvent } from '../core/events'

export interface SortCounters {
  comparisons: number
  swaps: number
  writes: number
}

/** Stan tablicy po zastosowaniu pewnej liczby zdarzeń. Tylko dane, zero rysowania. */
export interface SortState {
  values: number[]
  sorted: Uint8Array
  counters: SortCounters
  /** Ostatnie zastosowane zdarzenie, widok używa go do podświetlenia. */
  last: SortEvent | null
}

export function initialSortState(input: readonly number[]): SortState {
  return {
    values: input.slice(),
    sorted: new Uint8Array(input.length),
    counters: { comparisons: 0, swaps: 0, writes: 0 },
    last: null,
  }
}

export function applySortEvent(state: SortState, e: SortEvent): void {
  const { values, counters } = state
  switch (e.t) {
    case 'compare':
      counters.comparisons++
      break
    case 'swap': {
      const tmp = values[e.i]
      values[e.i] = values[e.j]
      values[e.j] = tmp
      counters.swaps++
      counters.writes += 2
      break
    }
    case 'set':
      values[e.i] = e.value
      counters.writes++
      break
    case 'sorted':
      state.sorted[e.i] = 1
      break
  }
  state.last = e
}

export function cloneSortState(state: SortState): SortState {
  return {
    values: state.values.slice(),
    sorted: state.sorted.slice(),
    counters: { ...state.counters },
    last: state.last,
  }
}
