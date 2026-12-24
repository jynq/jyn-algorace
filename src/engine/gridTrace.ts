import type { Board } from '../core/grid/board'
import type { PathAlgorithm, Route, Visit } from '../core/grid/search'

export const UNSEEN = 0
/** Odkryte, czeka w kolejce. */
export const FRONTIER = 1
export const VISITED = 2

/** Zapis przeszukiwania mapy. Krok to jedno odwiedzone pole, więc długość to liczba odwiedzonych pól. */
export class GridTrace {
  readonly board: Board
  readonly route: Route | null
  /** Stan każdego pola po `cursor` krokach. */
  readonly marks: Uint8Array
  /** Numer kroku, w którym pole odwiedzono; 0, jeśli jeszcze nie. */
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

  /** Mapa ma najwyżej kilka tysięcy pól, więc przewijanie wstecz to po prostu odtworzenie od początku. */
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
