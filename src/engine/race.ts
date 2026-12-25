/** Something that can be stepped through: a SortTrace, a GridTrace or a whole Race. */
export interface Timeline {
  readonly length: number
  readonly cursor: number
  seek(target: number): void
}

export interface Standing {
  /** Index of the racer in `Race.lanes`. */
  lane: number
  steps: number
  /** Place, starting from 1. Ties share a place and the next one is skipped (1, 1, 3). */
  place: number
}

/**
 * A race of several algorithms on the same data. All of them move in lockstep on a common timeline,
 * so the one that needs the fewest steps wins. Whoever has finished waits at the finish line.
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

  /** Moves every racer to its state after `target` steps. */
  seek(target: number): void {
    this.cursorValue = Math.max(0, Math.min(this.length, Math.floor(target)))
    for (const lane of this.lanes) lane.seek(this.cursorValue)
  }
}
