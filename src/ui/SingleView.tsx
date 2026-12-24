import { useEffect, useMemo, useState } from 'react'
import { generateInput } from '../core/inputs'
import { getSortAlgorithm } from '../core/registry'
import { SortTrace } from '../engine/trace'
import { AlgorithmInfo } from './AlgorithmInfo'
import { BarsCanvas } from './BarsCanvas'
import { formatClock, formatCompute, formatInt } from './format'
import { Legend } from './Legend'
import { measureSortMs } from './measure'
import { ShareButton } from './ShareButton'
import { useAppStore } from './store'
import { Transport } from './Transport'
import { usePlayback } from './usePlayback'

/** Jeden algorytm: animacja, liczniki i panel z wyjaśnieniem. */
export function SingleView() {
  const { algorithm, pattern, size, seed } = useAppStore()
  const info = getSortAlgorithm(algorithm)
  const trace = useMemo(
    () => new SortTrace(generateInput(pattern, size, seed), info.run),
    [info, pattern, size, seed],
  )
  const playback = usePlayback(trace)
  const state = trace.current
  const activeLine = state.last && state.last.t !== 'sorted' ? state.last.line : -1

  // Pomiar kosztuje kilkanaście ms, więc robimy go dopiero, gdy użytkownik przestanie
  // przesuwać suwaki. Do tego czasu pokazujemy wynik dla poprzednich ustawień jako nieaktualny.
  const [measured, setMeasured] = useState<{ trace: SortTrace; ms: number } | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => {
      setMeasured({ trace, ms: measureSortMs(info.run, trace.input) })
    }, 250)
    return () => clearTimeout(timer)
  }, [trace, info])
  const computeMs = measured && measured.trace === trace ? measured.ms : null

  return (
    <main className="stage">
      <div className="viz">
        <BarsCanvas state={state} maxValue={size} version={playback.cursor} />
        <Legend />
        <dl className="counters">
          <div>
            <dt>Porównania</dt>
            <dd>{formatInt(state.counters.comparisons)}</dd>
          </div>
          <div>
            <dt>Zamiany</dt>
            <dd>{formatInt(state.counters.swaps)}</dd>
          </div>
          <div>
            <dt>Zapisy</dt>
            <dd>{formatInt(state.counters.writes)}</dd>
          </div>
          <div title="Czas od startu animacji przy wybranej prędkości">
            <dt>Czas animacji</dt>
            <dd>{formatClock(playback.animationMs)}</dd>
          </div>
          <div title="Rzeczywisty czas działania algorytmu na tych danych, bez animacji (średnia z wielu przebiegów)">
            <dt>Czas obliczeń</dt>
            <dd>{formatCompute(computeMs)}</dd>
          </div>
        </dl>
        <Transport playback={playback} />
      </div>

      <aside className="panel">
        <AlgorithmInfo info={info} activeLine={activeLine} />
        <ShareButton label="Kopiuj link do tego przebiegu" />
      </aside>
    </main>
  )
}
