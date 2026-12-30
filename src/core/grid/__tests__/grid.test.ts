import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { cellCost, EMPTY, lineCells, moveEndpoint, MUD, neighbors, paintCell, WALL, type Board } from '../board'
import { GRID_SIZES, generateBoard, MAP_KINDS } from '../maps'
import { PATH_ALGORITHMS, getPathAlgorithm } from '../registry'
import type { Route } from '../search'

function board(...lines: string[]): Board {
  const text = lines.join('')
  return {
    cols: lines[0].length,
    rows: lines.length,
    cells: Uint8Array.from(text, (ch) => (ch === '#' ? WALL : ch === '~' ? MUD : EMPTY)),
    start: text.indexOf('S'),
    goal: text.indexOf('G'),
  }
}

function solve(id: string, b: Board): { visited: number[]; route: Route | null } {
  const run = getPathAlgorithm(id).run(b)
  const visited: number[] = []
  for (;;) {
    const step = run.next()
    if (step.done) return { visited, route: step.value }
    visited.push(step.value.cell)
  }
}

function cheapest(b: Board, cost: (cell: number) => number): number {
  const dist = Array.from(b.cells, () => Infinity)
  dist[b.start] = 0
  for (let changed = true; changed; ) {
    changed = false
    for (let c = 0; c < dist.length; c++) {
      if (dist[c] === Infinity) continue
      for (const n of neighbors(b, c)) {
        if (dist[c] + cost(n) < dist[n]) {
          dist[n] = dist[c] + cost(n)
          changed = true
        }
      }
    }
  }
  return dist[b.goal]
}

const anyBoard = fc
  .record({ cols: fc.integer({ min: 2, max: 9 }), rows: fc.integer({ min: 1, max: 9 }) })
  .chain(({ cols, rows }) =>
    fc
      .record({
        cells: fc.array(fc.constantFrom(EMPTY, EMPTY, EMPTY, WALL, MUD), { minLength: cols * rows, maxLength: cols * rows }),
        start: fc.nat(cols * rows - 1),
        shift: fc.integer({ min: 1, max: cols * rows - 1 }),
      })
      .map(({ cells, start, shift }): Board => {
        const goal = (start + shift) % (cols * rows)
        const data = Uint8Array.from(cells)
        data[start] = EMPTY
        data[goal] = EMPTY
        return { cols, rows, cells: data, start, goal }
      }),
  )

describe('pathfinding', () => {
  it.each(PATH_ALGORITHMS.map((a) => a.id))('%s: the path is continuous, avoids walls and has the reported cost', (id) => {
    fc.assert(
      fc.property(anyBoard, (b) => {
        const { visited, route } = solve(id, b)
        expect(new Set(visited).size).toBe(visited.length)
        if (!route) {
          expect(cheapest(b, () => 1)).toBe(Infinity)
          return
        }
        expect(route.cells[0]).toBe(b.start)
        expect(route.cells.at(-1)).toBe(b.goal)
        for (let i = 1; i < route.cells.length; i++) expect(neighbors(b, route.cells[i - 1])).toContain(route.cells[i])
        expect(route.cost).toBe(route.cells.slice(1).reduce((sum, c) => sum + cellCost(b, c), 0))
      }),
    )
  })

  it.each(['dijkstra', 'astar'])('%s: the path is the cheapest', (id) => {
    fc.assert(
      fc.property(anyBoard, (b) => {
        expect(solve(id, b).route?.cost ?? Infinity).toBe(cheapest(b, (c) => cellCost(b, c)))
      }),
    )
  })

  it('BFS: the path has the fewest cells', () => {
    fc.assert(
      fc.property(anyBoard, (b) => {
        expect((solve('bfs', b).route?.cells.length ?? Infinity) - 1).toBe(cheapest(b, () => 1))
      }),
    )
  })

  it('A* never visits more cells than Dijkstra', () => {
    fc.assert(
      fc.property(anyBoard, (b) => {
        expect(solve('astar', b).visited.length).toBeLessThanOrEqual(solve('dijkstra', b).visited.length)
      }),
    )
  })

  it('BFS goes through mud, Dijkstra avoids it', () => {
    const b = board('S~~G', '....')
    expect(solve('bfs', b).route?.cost).toBe(11)
    expect(solve('dijkstra', b).route?.cost).toBe(5)
  })
})

describe('maps', () => {
  const kinds = MAP_KINDS.map((k) => k.id)

  it.each(kinds)('%s: the same for the same seed and always passable', (kind) => {
    for (const { id } of GRID_SIZES) {
      for (let seed = 0; seed < 15; seed++) {
        const b = generateBoard(kind, id, seed)
        expect(b).toEqual(generateBoard(kind, id, seed))
        expect(b.cells[b.start]).toBe(EMPTY)
        expect(b.cells[b.goal]).toBe(EMPTY)
        expect(solve('bfs', b).route).not.toBeNull()
      }
    }
  })

  it('the maze depends on the seed', () => {
    expect(generateBoard('maze', 'm', 1).cells).not.toEqual(generateBoard('maze', 'm', 2).cells)
  })

  it('every free cell of the maze is connected to the start', () => {
    const b = generateBoard('maze', 's', 3)
    b.cells.forEach((cell, c) => {
      if (cell !== WALL && c !== b.start) expect(solve('bfs', { ...b, goal: c }).route).not.toBeNull()
    })
  })
})

describe('map editing', () => {
  const b = board('S..', '..G')

  it('paints a cell without changing the original', () => {
    expect(paintCell(b, 1, WALL).cells[1]).toBe(WALL)
    expect(b.cells[1]).toBe(EMPTY)
  })

  it('does not paint over the start or the goal', () => {
    expect(paintCell(b, b.start, WALL)).toBe(b)
    expect(paintCell(b, b.goal, MUD)).toBe(b)
  })

  it('moving the start removes a wall but never lands on the goal', () => {
    const moved = moveEndpoint(paintCell(b, 1, WALL), 'start', 1)
    expect(moved.start).toBe(1)
    expect(moved.cells[1]).toBe(EMPTY)
    expect(moveEndpoint(b, 'start', b.goal)).toBe(b)
  })

  it('a fast mouse move leaves no gaps', () => {
    const wide = { ...b, cols: 10, rows: 10 }
    expect(lineCells(wide, 0, 3)).toEqual([0, 1, 2, 3])
    const diagonal = lineCells(wide, 99, 0)
    expect([diagonal[0], diagonal.at(-1)]).toEqual([99, 0])
    expect(diagonal).toHaveLength(10)
  })
})
