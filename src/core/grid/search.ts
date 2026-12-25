import { cellCost, neighbors, type Board } from './board'

/** One step: the algorithm visits a cell and queues the newly discovered ones. */
export interface Visit {
  cell: number
  discovered: number[]
}

export interface Route {
  /** Cells from start to goal, inclusive. */
  cells: number[]
  cost: number
}

/** Describes every visited cell and finally returns the route, or null if there is none. */
export type PathAlgorithm = (board: Board) => Generator<Visit, Route | null, void>

function buildRoute(board: Board, parent: Int32Array): Route {
  const cells = [board.goal]
  while (cells[cells.length - 1] !== board.start) cells.push(parent[cells[cells.length - 1]])
  cells.reverse()
  return { cells, cost: cells.slice(1).reduce((sum, c) => sum + cellCost(board, c), 0) }
}

/** Breadth-first search: a plain queue. Counts cells, not their cost. */
export function* bfs(board: Board): Generator<Visit, Route | null, void> {
  const parent = new Int32Array(board.cells.length).fill(-1)
  parent[board.start] = board.start
  const queue = [board.start]
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    const discovered: number[] = []
    if (cell !== board.goal) {
      for (const n of neighbors(board, cell)) {
        if (parent[n] !== -1) continue
        parent[n] = cell
        queue.push(n)
        discovered.push(n)
      }
    }
    yield { cell, discovered }
    if (cell === board.goal) return buildRoute(board, parent)
  }
  return null
}

interface Entry {
  cell: number
  /** Route cost from the start plus the estimate to the goal. */
  total: number
  /** Estimate to the goal; breaks ties in favour of cells closer to it. */
  estimate: number
  /** Insertion order, the last tie-breaker: it makes every run identical. */
  order: number
}

const before = (a: Entry, b: Entry) =>
  a.total !== b.total ? a.total < b.total : a.estimate !== b.estimate ? a.estimate < b.estimate : a.order < b.order

/** Binary heap with the smallest element on top. */
class MinHeap {
  private readonly items: Entry[] = []

  push(entry: Entry): void {
    const { items } = this
    let i = items.length
    items.push(entry)
    while (i > 0) {
      const up = (i - 1) >> 1
      if (!before(entry, items[up])) break
      items[i] = items[up]
      i = up
    }
    items[i] = entry
  }

  pop(): Entry | undefined {
    const { items } = this
    const top = items[0]
    const last = items.pop()
    if (!last || items.length === 0) return top
    let i = 0
    for (;;) {
      let child = 2 * i + 1
      if (child >= items.length) break
      if (child + 1 < items.length && before(items[child + 1], items[child])) child++
      if (!before(items[child], last)) break
      items[i] = items[child]
      i = child
    }
    items[i] = last
    return top
  }
}

/** Dijkstra and A* are the same algorithm; only the estimated distance to the goal differs. */
function* cheapestFirst(board: Board, estimate: (cell: number) => number): Generator<Visit, Route | null, void> {
  const size = board.cells.length
  const parent = new Int32Array(size).fill(-1)
  const cost = new Float64Array(size).fill(Infinity)
  const visited = new Uint8Array(size)
  const heap = new MinHeap()
  let order = 0
  const push = (cell: number) => {
    const h = estimate(cell)
    heap.push({ cell, total: cost[cell] + h, estimate: h, order: order++ })
  }
  cost[board.start] = 0
  push(board.start)
  for (let entry = heap.pop(); entry; entry = heap.pop()) {
    const { cell } = entry
    // The same cell may have entered the heap several times; only the cheapest entry counts.
    if (visited[cell]) continue
    visited[cell] = 1
    const discovered: number[] = []
    if (cell !== board.goal) {
      for (const n of neighbors(board, cell)) {
        const next = cost[cell] + cellCost(board, n)
        if (next >= cost[n]) continue
        if (cost[n] === Infinity) discovered.push(n)
        cost[n] = next
        parent[n] = cell
        push(n)
      }
    }
    yield { cell, discovered }
    if (cell === board.goal) return buildRoute(board, parent)
  }
  return null
}

export const dijkstra: PathAlgorithm = (board) => cheapestFirst(board, () => 0)

/** The estimate is the vertical plus horizontal distance: it never overestimates, so the route is the cheapest. */
export const astar: PathAlgorithm = (board) => {
  const gx = board.goal % board.cols
  const gy = Math.floor(board.goal / board.cols)
  return cheapestFirst(
    board,
    (cell) => Math.abs((cell % board.cols) - gx) + Math.abs(Math.floor(cell / board.cols) - gy),
  )
}
