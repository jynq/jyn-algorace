import type { SortAlgorithm, SortEvent } from '../core/events'
import { applySortEvent, cloneSortState, initialSortState, type SortState } from './sortState'

const SNAPSHOT_EVERY = 500

/**
 * Pełny zapis przebiegu algorytmu. Pozwala odtworzyć stan po dowolnej liczbie kroków,
 * także wstecz: wraca do najbliższego snapshotu i dogrywa brakujące zdarzenia.
 */
export class SortTrace {
  readonly input: readonly number[]
  readonly events: SortEvent[] = []
  private readonly snapshots: SortState[] = []
  private state: SortState
  private cursorValue = 0

  constructor(input: readonly number[], algorithm: SortAlgorithm) {
    this.input = input.slice()
    const working = input.slice()
    const replay = initialSortState(input)
    this.snapshots.push(cloneSortState(replay))
    for (const e of algorithm(working)) {
      this.events.push(e)
      applySortEvent(replay, e)
      if (this.events.length % SNAPSHOT_EVERY === 0) this.snapshots.push(cloneSortState(replay))
    }
    this.state = initialSortState(input)
  }

  get length(): number {
    return this.events.length
  }

  get cursor(): number {
    return this.cursorValue
  }

  get current(): Readonly<SortState> {
    return this.state
  }

  /** Ustawia stan po `target` zdarzeniach (0 = dane wejściowe, length = koniec). */
  seek(target: number): void {
    const to = Math.max(0, Math.min(this.length, Math.floor(target)))
    if (to < this.cursorValue || to - this.cursorValue > SNAPSHOT_EVERY) {
      const snapIndex = Math.floor(to / SNAPSHOT_EVERY)
      this.state = cloneSortState(this.snapshots[snapIndex])
      this.cursorValue = snapIndex * SNAPSHOT_EVERY
    }
    while (this.cursorValue < to) applySortEvent(this.state, this.events[this.cursorValue++])
    if (to === 0) this.state.last = null
    else this.state.last = this.events[to - 1]
  }
}
