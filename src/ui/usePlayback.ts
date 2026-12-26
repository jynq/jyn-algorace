import { useEffect, useRef, useState } from 'react'
import { Player } from '../engine/player'
import type { Timeline } from '../engine/race'
import { speedToStepsPerSecond, useAppStore } from './store'

export function usePlayback(timeline: Timeline) {
  const speed = useAppStore((s) => s.speeds[s.mode])
  const playerRef = useRef(new Player())
  const [cursor, setCursor] = useState(timeline.cursor)
  const [playing, setPlaying] = useState(false)
  const [animationMs, setAnimationMs] = useState(0)

  const [shownTimeline, setShownTimeline] = useState(timeline)
  if (shownTimeline !== timeline) {
    setShownTimeline(timeline)
    setCursor(0)
    setPlaying(false)
    setAnimationMs(0)
  }

  useEffect(() => {
    playerRef.current.stepsPerSecond = speedToStepsPerSecond(speed)
  }, [speed])

  useEffect(() => {
    if (!playing) return
    const player = playerRef.current
    player.play()
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(now - last, 250)
      const steps = player.tick(now - last)
      last = now
      setAnimationMs((ms) => ms + dt)
      if (steps > 0) {
        timeline.seek(timeline.cursor + steps)
        setCursor(timeline.cursor)
        if (timeline.cursor >= timeline.length) {
          player.pause()
          setPlaying(false)
          return
        }
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      player.pause()
    }
  }, [playing, timeline])

  const seek = (target: number) => {
    timeline.seek(target)
    setCursor(timeline.cursor)
    if (timeline.cursor === 0) setAnimationMs(0)
  }

  const togglePlay = () => {
    if (!playing && timeline.cursor >= timeline.length) seek(0)
    setPlaying((p) => !p)
  }

  const jumpTo = (target: number) => {
    setPlaying(false)
    seek(target)
  }

  const clickedRef = useRef<Element | null>(null)
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      clickedRef.current = e.target instanceof Element ? e.target.closest('button, summary') : null
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Tab') clickedRef.current = null
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const target = e.target instanceof HTMLElement ? e.target : document.body
      const isSlider = target instanceof HTMLInputElement && target.type === 'range'
      if (target instanceof HTMLSelectElement || (target instanceof HTMLInputElement && !isSlider)) return
      if (e.code === 'Space') {
        const control = target.closest<HTMLElement>('button, summary')
        // Space presses a control reached with the keyboard, but after a mouse click it should still play.
        if (control && control !== clickedRef.current) return
        e.preventDefault()
        if (e.repeat) return
        control?.blur()
        togglePlay()
      } else if (isSlider) {
        return
      } else if (e.code === 'ArrowRight') {
        jumpTo(timeline.cursor + 1)
      } else if (e.code === 'ArrowLeft') {
        jumpTo(timeline.cursor - 1)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  })

  return { cursor, length: timeline.length, done: cursor >= timeline.length, animationMs, playing, togglePlay, jumpTo }
}

export type Playback = ReturnType<typeof usePlayback>
