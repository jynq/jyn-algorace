import { EMPTY, MUD, WALL } from '../core/grid/board'
import { FRONTIER, VISITED, type GridTrace } from '../engine/gridTrace'

export interface GridTheme {
  background: string
  line: string
  wall: string
  mud: string
  frontier: string
  visitedFrom: string
  visitedTo: string
  route: string
  start: string
  goal: string
}

/** Draws the map and the search progress. The route appears only once the algorithm reaches the goal. */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  trace: GridTrace,
  width: number,
  height: number,
  theme: GridTheme,
): void {
  const { board, marks, order, route } = trace
  const { cols, rows, cells } = board
  const size = Math.min(width / cols, height / rows)
  const gap = size > 7 ? 1 : 0.5
  const fillCell = (cell: number, color: string, inset = 0) => {
    ctx.fillStyle = color
    const side = size - gap - 2 * inset
    ctx.fillRect((cell % cols) * size + gap / 2 + inset, Math.floor(cell / cols) * size + gap / 2 + inset, side, side)
  }

  ctx.fillStyle = theme.line
  ctx.fillRect(0, 0, width, height)
  for (let c = 0; c < cells.length; c++) {
    if (cells[c] === WALL) fillCell(c, theme.wall)
    if (cells[c] === EMPTY) fillCell(c, theme.background)
    if (cells[c] === MUD) fillCell(c, theme.mud)
    if (marks[c] === 0) continue
    // On mud the marker is smaller, so that the terrain under it stays visible.
    const inset = cells[c] === MUD ? size * 0.22 : 0
    if (marks[c] === FRONTIER) fillCell(c, theme.frontier, inset)
    if (marks[c] === VISITED) {
      const age = Math.round((order[c] / trace.length) * 100)
      fillCell(c, `color-mix(in srgb, ${theme.visitedTo} ${age}%, ${theme.visitedFrom})`, inset)
    }
  }

  const center = (cell: number): [number, number] => [
    ((cell % cols) + 0.5) * size,
    (Math.floor(cell / cols) + 0.5) * size,
  ]

  if (route && trace.cursor >= trace.length) {
    ctx.strokeStyle = theme.route
    ctx.lineWidth = Math.max(2.5, size * 0.32)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (const cell of route.cells) ctx.lineTo(...center(cell))
    ctx.stroke()
  }

  for (const [cell, color] of [
    [board.start, theme.start],
    [board.goal, theme.goal],
  ] as const) {
    ctx.beginPath()
    ctx.arc(...center(cell), Math.max(4, size * 0.48), 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = theme.background
    ctx.lineWidth = Math.max(1, size * 0.1)
    ctx.stroke()
  }
}
