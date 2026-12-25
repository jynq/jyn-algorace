import type { SortState } from '../engine/sortState'

export interface BarsTheme {
  background: string
  bar: string
  compare: string
  write: string
  sorted: string
}

/**
 * Draws the array state as bars. Knows nothing about the algorithm: it only receives the state.
 * `width` and `height` are in CSS pixels; the context already has the devicePixelRatio scale set.
 */
export function drawBars(
  ctx: CanvasRenderingContext2D,
  state: Readonly<SortState>,
  maxValue: number,
  width: number,
  height: number,
  theme: BarsTheme,
): void {
  const { values, sorted, last } = state
  const n = values.length
  ctx.fillStyle = theme.background
  ctx.fillRect(0, 0, width, height)
  if (n === 0) return

  const slot = width / n
  const gap = slot > 6 ? Math.min(2, slot * 0.15) : 0
  const barWidth = Math.max(1, slot - gap)

  let hotA = -1
  let hotB = -1
  let hotColor = theme.compare
  if (last && last.t !== 'sorted') {
    hotA = last.i
    hotB = last.t === 'set' ? -1 : last.j
    hotColor = last.t === 'compare' ? theme.compare : theme.write
  }

  for (let k = 0; k < n; k++) {
    const h = Math.max(1, (values[k] / maxValue) * (height - 8))
    if (k === hotA || k === hotB) ctx.fillStyle = hotColor
    else if (sorted[k]) ctx.fillStyle = theme.sorted
    else ctx.fillStyle = theme.bar
    const x = k * slot + gap / 2
    const radius = Math.min(barWidth / 2, 3)
    if (barWidth > 4) {
      ctx.beginPath()
      ctx.roundRect(x, height - h, barWidth, h, [radius, radius, 0, 0])
      ctx.fill()
    } else {
      ctx.fillRect(x, height - h, barWidth, h)
    }
  }
}
