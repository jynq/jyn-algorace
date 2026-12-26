import { useRef, type PointerEvent } from 'react'
import { EMPTY, lineCells, moveEndpoint, paintCell, type Board, type Cell } from '../core/grid/board'
import type { GridTrace } from '../engine/gridTrace'
import { drawGrid } from '../view/gridRenderer'
import { useCanvas } from './useCanvas'

interface Props {
  trace: GridTrace
  version: number
  tool: Cell
  onEdit: (edit: (board: Board) => Board) => void
}

export function GridCanvas({ trace, version, tool, onEdit }: Props) {
  const { board } = trace
  const strokeRef = useRef<{ what: 'start' | 'goal' | Cell; last: number; origin: Board } | null>(null)
  const canvasRef = useCanvas((ctx, width, height, color) =>
    drawGrid(ctx, trace, width, height, {
      background: color('--canvas-bg'),
      line: color('--grid-line'),
      wall: color('--wall'),
      mud: color('--mud'),
      frontier: color('--frontier'),
      visitedFrom: color('--visited-from'),
      visitedTo: color('--visited-to'),
      route: color('--route'),
      start: color('--start'),
      goal: color('--goal'),
    }),
  )

  const cellAt = (e: PointerEvent<HTMLCanvasElement>): number => {
    const box = e.currentTarget.getBoundingClientRect()
    const clamp = (value: number, max: number) => Math.max(0, Math.min(max - 1, Math.floor(value * max)))
    return (
      clamp((e.clientY - box.top) / box.height, board.rows) * board.cols +
      clamp((e.clientX - box.left) / box.width, board.cols)
    )
  }

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const cell = cellAt(e)
    if (cell === board.start || cell === board.goal) {
      strokeRef.current = { what: cell === board.start ? 'start' : 'goal', last: cell, origin: board }
      return
    }
    // Starting on a cell of the same kind erases it, so the same gesture undoes a mistake.
    const what = board.cells[cell] === tool ? EMPTY : tool
    strokeRef.current = { what, last: cell, origin: board }
    onEdit((b) => paintCell(b, cell, what))
  }

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current
    if (!stroke || !e.isPrimary) return
    const cell = cellAt(e)
    const { what, last, origin } = stroke
    if (cell === last) return
    stroke.last = cell
    if (what === 'start' || what === 'goal') {
      if (cell === (what === 'start' ? origin.goal : origin.start)) return
      // Moving from the original map keeps the walls and mud that the endpoint only passes over.
      onEdit(() => moveEndpoint(origin, what, cell))
    } else onEdit((b) => lineCells(b, last, cell).reduce((acc, c) => paintCell(acc, c, what), b))
  }

  const endStroke = () => {
    strokeRef.current = null
  }

  return (
    <canvas
      ref={canvasRef}
      className="grid-canvas"
      style={{ aspectRatio: `${board.cols} / ${board.rows}` }}
      data-version={version}
      role="img"
      aria-label="Mapa z postępem szukania drogi"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endStroke}
      onPointerCancel={endStroke}
    />
  )
}
