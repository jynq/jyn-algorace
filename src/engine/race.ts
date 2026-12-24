import type { SortAlgorithm } from '../core/events'
import { SortTrace } from './trace'

export interface Standing {
  /** Indeks zawodnika w `Race.lanes`. */
  lane: number
  steps: number
  /** Miejsce od 1. Przy remisie wspólne, a następne przepada (1, 1, 3). */
  place: number
}

/**
 * Wyścig kilku algorytmów na tych samych danych. Wszyscy idą krok w krok na wspólnej osi czasu,
 * więc wygrywa ten, kto potrzebuje najmniej kroków. Kto skończył, czeka na mecie.
 */
export class Race {
  readonly lanes: readonly SortTrace[]
  readonly standings: readonly Standing[]
  readonly length: number
  private cursorValue = 0

  constructor(input: readonly number[], algorithms: readonly SortAlgorithm[]) {
    this.lanes = algorithms.map((algorithm) => new SortTrace(input, algorithm))
    this.length = Math.max(0, ...this.lanes.map((lane) => lane.length))
    this.standings = this.lanes
      .map((trace, lane) => ({
        lane,
        steps: trace.length,
        place: 1 + this.lanes.filter((other) => other.length < trace.length).length,
      }))
      .sort((a, b) => a.steps - b.steps)
  }

  get cursor(): number {
    return this.cursorValue
  }

  /** Ustawia wszystkich zawodników po `target` krokach. */
  seek(target: number): void {
    this.cursorValue = Math.max(0, Math.min(this.length, Math.floor(target)))
    for (const lane of this.lanes) lane.seek(this.cursorValue)
  }
}
