import { useEffect, useRef } from 'react'

/** Dopasowuje canvas do rozmiaru elementu i gęstości ekranu, a rysuje po każdym renderze i zmianie rozmiaru. */
export function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, color: (name: string) => string) => void,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ width: 0, height: 0 })

  const redraw = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { width, height } = sizeRef.current
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const css = getComputedStyle(canvas)
    draw(ctx, width, height, (name) => css.getPropertyValue(name).trim())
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

  return canvasRef
}
