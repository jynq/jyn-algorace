import { useEffect, useRef } from 'react'
import { useTheme } from '../hooks/useTheme'

export function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, color: (name: string) => string) => void,
) {
  // Canvas colors come from CSS variables, so a theme change has to redraw it.
  useTheme()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ width: 0, height: 0 })

  const redraw = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { width, height } = sizeRef.current
    const dpr = window.devicePixelRatio || 1
    // Moving the window to another screen changes the ratio without a resize event.
    const pixelWidth = Math.round(width * dpr)
    const pixelHeight = Math.round(height * dpr)
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const css = getComputedStyle(canvas)
    draw(ctx, width, height, (name) => css.getPropertyValue(name).trim())
  }

  const redrawRef = useRef(redraw)
  useEffect(() => {
    redrawRef.current = redraw
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      sizeRef.current = { width, height }
      redrawRef.current()
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useEffect(redraw)

  return canvasRef
}
