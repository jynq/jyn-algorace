export interface Timeline {
  readonly length: number
  readonly cursor: number
  seek(target: number): void
}

export interface Standing {
  lane: number
  steps: number
  /** Place, starting from 1. Ties share a place and the next one is skipped (1, 1, 3). */
  place: number
}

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

  seek(target: number): void {
    this.cursorValue = Math.max(0, Math.min(this.length, Math.floor(target)))
    for (const lane of this.lanes) lane.seek(this.cursorValue)
  }
}
