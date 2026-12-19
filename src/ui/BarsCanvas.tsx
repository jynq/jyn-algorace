import { useEffect, useRef } from 'react'
import type { SortState } from '../engine/sortState'
import { drawBars, type BarsTheme } from '../view/barsRenderer'

function readTheme(el: HTMLElement): BarsTheme {
  const css = getComputedStyle(el)
  const v = (name: string) => css.getPropertyValue(name).trim()
  return {
    background: v('--canvas-bg'),
    bar: v('--bar'),
    compare: v('--bar-compare'),
    write: v('--bar-write'),
    sorted: v('--bar-sorted'),
  }
}

interface Props {
  state: Readonly<SortState>
  maxValue: number
  /** Zmienia się przy każdym kroku, żeby wymusić przerysowanie. */
  version: number
}

export function BarsCanvas({ state, maxValue, version }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ width: 0, height: 0 })

  const redraw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = sizeRef.current
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawBars(ctx, state, maxValue, width, height, readTheme(canvas))
  }

  // ResizeObserver żyje dłużej niż jeden render, więc woła zawsze najnowszą wersję redraw.
  const redrawRef = useRef(redraw)
  useEffect(() => {
    redrawRef.current = redraw
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      sizeRef.current = { width, height }
      redrawRef.current()
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useEffect(redraw)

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
