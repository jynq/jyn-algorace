import { useEffect, useMemo, useRef, useState } from 'react'
import { generateInput } from '../core/inputs'
import { getSortAlgorithm } from '../core/registry'
import { Player } from '../engine/player'
import { SortTrace } from '../engine/trace'
import { measureSortMs } from './measure'
import { speedToStepsPerSecond, useAppStore } from './store'

/** Łączy konfigurację ze store z silnikiem: buduje trace i napędza Player przez requestAnimationFrame. */
export function useSortPlayback() {
  const { algorithm, pattern, size, seed, speed } = useAppStore()
  const trace = useMemo(
    () => new SortTrace(generateInput(pattern, size, seed), getSortAlgorithm(algorithm).run),
    [algorithm, pattern, size, seed],
  )

  // Pomiar kosztuje kilkanaście ms, więc robimy go dopiero, gdy użytkownik przestanie
  // przesuwać suwaki. Do tego czasu pokazujemy wynik dla poprzednich ustawień jako nieaktualny.
  const [measured, setMeasured] = useState<{ trace: SortTrace; ms: number } | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => {
      setMeasured({ trace, ms: measureSortMs(getSortAlgorithm(algorithm).run, trace.input) })
    }, 250)
    return () => clearTimeout(timer)
  }, [trace, algorithm])
  const computeMs = measured && measured.trace === trace ? measured.ms : null
  const playerRef = useRef(new Player())
  const [cursor, setCursor] = useState(0)
  const [playing, setPlaying] = useState(false)
  /** Ile trwa animacja od początku przebiegu (liczone tylko w trakcie odtwarzania). */
  const [animationMs, setAnimationMs] = useState(0)

  // Nowa konfiguracja = nowy trace: wracamy na początek (wzorzec "stan z poprzedniego renderu").
  const [shownTrace, setShownTrace] = useState(trace)
  if (shownTrace !== trace) {
    setShownTrace(trace)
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
        const next = Math.min(trace.length, trace.cursor + steps)
        trace.seek(next)
        setCursor(next)
        if (next >= trace.length) {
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
  }, [playing, trace])

  const seek = (target: number) => {
    trace.seek(target)
    setCursor(trace.cursor)
    if (trace.cursor === 0) setAnimationMs(0)
  }

  return {
    trace,
    cursor,
    computeMs,
    animationMs,
    playing,
    togglePlay: () => {
      if (!playing && trace.cursor >= trace.length) seek(0)
      setPlaying((p) => !p)
    },
    pause: () => setPlaying(false),
    stepForward: () => seek(trace.cursor + 1),
    stepBack: () => seek(trace.cursor - 1),
    seek,
  }
}
