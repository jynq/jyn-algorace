import { useEffect, useRef, useState } from 'react'
import { Player } from '../engine/player'
import { speedToStepsPerSecond, useAppStore } from './store'

/** Coś, co da się przewijać krok po kroku: pojedynczy SortTrace albo cały Race. */
export interface Timeline {
  readonly length: number
  readonly cursor: number
  seek(target: number): void
}

/** Napędza oś czasu przez requestAnimationFrame i obsługuje skróty klawiszowe. */
export function usePlayback(timeline: Timeline) {
  const speed = useAppStore((s) => s.speeds[s.mode])
  const playerRef = useRef(new Player())
  const [cursor, setCursor] = useState(timeline.cursor)
  const [playing, setPlaying] = useState(false)
  /** Ile trwa animacja od początku przebiegu (liczone tylko w trakcie odtwarzania). */
  const [animationMs, setAnimationMs] = useState(0)

  // Nowa konfiguracja = nowa oś czasu: wracamy na początek (wzorzec "stan z poprzedniego renderu").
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

  /** Ręczne przewinięcie zawsze zatrzymuje odtwarzanie. */
  const jumpTo = (target: number) => {
    setPlaying(false)
    seek(target)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      } else if (e.code === 'ArrowRight') {
        jumpTo(timeline.cursor + 1)
      } else if (e.code === 'ArrowLeft') {
        jumpTo(timeline.cursor - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return { cursor, length: timeline.length, done: cursor >= timeline.length, animationMs, playing, togglePlay, jumpTo }
}

export type Playback = ReturnType<typeof usePlayback>
