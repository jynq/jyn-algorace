import type { SortState } from '../engine/sortState'
import { drawBars } from '../view/barsRenderer'
import { useCanvas } from './useCanvas'

interface Props {
  state: Readonly<SortState>
  maxValue: number
  /** Zmienia się przy każdym kroku, żeby wymusić przerysowanie. */
  version: number
}

export function BarsCanvas({ state, maxValue, version }: Props) {
  const canvasRef = useCanvas((ctx, width, height, color) =>
    drawBars(ctx, state, maxValue, width, height, {
      background: color('--canvas-bg'),
      bar: color('--bar'),
      compare: color('--bar-compare'),
      write: color('--bar-write'),
      sorted: color('--bar-sorted'),
    }),
  )

  return (
    <canvas
      ref={canvasRef}
      className="bars-canvas"
      data-version={version}
      role="img"
      aria-label="Wizualizacja tablicy jako słupki"
    />
  )
}
