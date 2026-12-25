import type { Board } from '../core/grid/board'
import type { PathAlgorithm, Route, Visit } from '../core/grid/search'

export const UNSEEN = 0
/** Discovered, waiting in the queue. */
export const FRONTIER = 1
export const VISITED = 2

/** Recording of a map search. A step is one visited cell, so the length is the number of visited cells. */
export class GridTrace {
  readonly board: Board
  readonly route: Route | null
  /** State of every cell after `cursor` steps. */
  readonly marks: Uint8Array
  /** Number of the step in which the cell was visited; 0 if not yet. */
  readonly order: Uint16Array
  private readonly visits: Visit[] = []
  private cursorValue = 0

  constructor(board: Board, algorithm: PathAlgorithm) {
    this.board = board
    this.marks = new Uint8Array(board.cells.length)
    this.order = new Uint16Array(board.cells.length)
    this.marks[board.start] = FRONTIER
    const run = algorithm(board)
    let step = run.next()
    while (!step.done) {
      this.visits.push(step.value)
      step = run.next()
    }
    this.route = step.value
  }

  get length(): number {
    return this.visits.length
  }

  get cursor(): number {
    return this.cursorValue
  }

  /** A map has a few thousand cells at most, so seeking backwards simply replays from the beginning. */
  seek(target: number): void {
    const to = Math.max(0, Math.min(this.length, Math.floor(target)))
    if (to < this.cursorValue) {
      this.marks.fill(UNSEEN)
      this.order.fill(0)
      this.marks[this.board.start] = FRONTIER
      this.cursorValue = 0
    }
    while (this.cursorValue < to) {
      const { cell, discovered } = this.visits[this.cursorValue++]
      this.marks[cell] = VISITED
      this.order[cell] = this.cursorValue
      for (const c of discovered) this.marks[c] = FRONTIER
    }
  }
}
