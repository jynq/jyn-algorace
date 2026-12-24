/** Coś, co da się przewijać krok po kroku: SortTrace, GridTrace albo cały Race. */
export interface Timeline {
  readonly length: number
  readonly cursor: number
  seek(target: number): void
}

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
export class Race<T extends Timeline> implements Timeline {
  readonly lanes: readonly T[]
  readonly standings: readonly Standing[]
  readonly length: number
  private cursorValue = 0

  constructor(lanes: readonly T[]) {
    this.lanes = lanes
    this.length = Math.max(0, ...lanes.map((lane) => lane.length))
    this.standings = lanes
      .map((timeline, lane) => ({
        lane,
        steps: timeline.length,
        place: 1 + lanes.filter((other) => other.length < timeline.length).length,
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
