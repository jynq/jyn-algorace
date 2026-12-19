import { useEffect, useState } from 'react'
import { INPUT_PATTERNS, type InputPattern } from '../core/inputs'
import { getSortAlgorithm, SORT_ALGORITHMS } from '../core/registry'
import { MAX_SIZE, MIN_SIZE, serializeConfig } from '../share/url'
import { AlgorithmInfo } from './AlgorithmInfo'
import { BarsCanvas } from './BarsCanvas'
import { speedToStepsPerSecond, useAppStore } from './store'
import { useSortPlayback } from './useSortPlayback'

const fmt = new Intl.NumberFormat('pl-PL')

function formatCompute(ms: number | null): string {
  if (ms === null) return '…'
  if (ms < 0.01) return '< 0,01 ms'
  if (ms < 10) return `${ms.toLocaleString('pl-PL', { maximumFractionDigits: 2 })} ms`
  return `${ms.toLocaleString('pl-PL', { maximumFractionDigits: 0 })} ms`
}

function formatClock(ms: number): string {
  const total = ms / 1000
  const minutes = Math.floor(total / 60)
  const seconds = (total - minutes * 60).toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return minutes > 0 ? `${minutes}:${seconds.padStart(4, '0')}` : `${seconds} s`
}

export function App() {
  const store = useAppStore()
  const { trace, cursor, computeMs, animationMs, playing, togglePlay, pause, stepForward, stepBack, seek } =
    useSortPlayback()
  const info = getSortAlgorithm(store.algorithm)
  const state = trace.current
  const activeLine = state.last && state.last.t !== 'sorted' ? state.last.line : -1
  const done = cursor >= trace.length
  const [copied, setCopied] = useState(false)

  // Przeglądarki limitują replaceState (Safari: 100 razy na 10 s), a suwak rozmiaru
  // zmienia stan przy każdym ruchu. Adres aktualizujemy dopiero, gdy wartości się uspokoją.
  const query = serializeConfig(store)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.location.search !== query) {
        window.history.replaceState(null, '', `${window.location.pathname}${query}`)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      } else if (e.code === 'ArrowRight') {
        pause()
        stepForward()
      } else if (e.code === 'ArrowLeft') {
        pause()
        stepBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${query}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>
          Algo<span>race</span>
        </h1>
        <p>Algorytmy sortowania krok po kroku. Spacja: start/pauza, strzałki: krok.</p>
      </header>

      <section className="controls" aria-label="Ustawienia">
        <label>
          Algorytm
          <select value={store.algorithm} onChange={(e) => store.setAlgorithm(e.target.value)}>
            {SORT_ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Dane
          <select value={store.pattern} onChange={(e) => store.setPattern(e.target.value as InputPattern)}>
            {INPUT_PATTERNS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rozmiar: {store.size}
          <input
            type="range"
            min={MIN_SIZE}
            max={MAX_SIZE}
            value={store.size}
            onChange={(e) => store.setSize(Number(e.target.value))}
          />
        </label>
        <label>
          Ziarno
          <span className="seed">
            <input
              type="number"
              min={0}
              value={store.seed}
              onChange={(e) => store.setSeed(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
            />
            <button type="button" onClick={() => store.setSeed(Math.floor(Math.random() * 100000))} title="Nowe dane">
              Losuj
            </button>
          </span>
        </label>
        <label>
          Prędkość: {fmt.format(speedToStepsPerSecond(store.speed))} kroków/s
          <input
            type="range"
            min={0}
            max={100}
            value={store.speed}
            onChange={(e) => store.setSpeed(Number(e.target.value))}
          />
        </label>
      </section>

      <main className="stage">
        <div className="viz">
          <BarsCanvas state={state} maxValue={store.size} version={cursor} />
          <ul className="legend" aria-label="Legenda kolorów">
            <li>
              <i style={{ background: 'var(--bar)' }} />
              jeszcze nieposortowany
            </li>
            <li>
              <i style={{ background: 'var(--bar-compare)' }} />
              właśnie porównywany
            </li>
            <li>
              <i style={{ background: 'var(--bar-write)' }} />
              zamiana lub zapis
            </li>
            <li>
              <i style={{ background: 'var(--bar-sorted)' }} />
              na swoim miejscu
            </li>
          </ul>
          <dl className="counters">
            <div>
              <dt>Porównania</dt>
              <dd>{fmt.format(state.counters.comparisons)}</dd>
            </div>
            <div>
              <dt>Zamiany</dt>
              <dd>{fmt.format(state.counters.swaps)}</dd>
            </div>
            <div>
              <dt>Zapisy</dt>
              <dd>{fmt.format(state.counters.writes)}</dd>
            </div>
            <div title="Czas od startu animacji przy wybranej prędkości">
              <dt>Czas animacji</dt>
              <dd>{formatClock(animationMs)}</dd>
            </div>
            <div title="Rzeczywisty czas działania algorytmu na tych danych, bez animacji (średnia z wielu przebiegów)">
              <dt>Czas obliczeń</dt>
              <dd>{formatCompute(computeMs)}</dd>
            </div>
          </dl>
          <div className="transport">
            <button
              type="button"
              onClick={() => {
                pause()
                seek(0)
              }}
              aria-label="Na początek"
            >
              ⏮
            </button>
            <button
              type="button"
              onClick={() => {
                pause()
                stepBack()
              }}
              aria-label="Krok wstecz"
            >
              ◂
            </button>
            <button type="button" className="primary" onClick={togglePlay} aria-label={playing ? 'Pauza' : 'Start'}>
              {playing ? '❚❚' : done ? '↺' : '▶'}
            </button>
            <button
              type="button"
              onClick={() => {
                pause()
                stepForward()
              }}
              aria-label="Krok do przodu"
            >
              ▸
            </button>
            <button
              type="button"
              onClick={() => {
                pause()
                seek(trace.length)
              }}
              aria-label="Na koniec"
            >
              ⏭
            </button>
            <input
              className="timeline"
              type="range"
              min={0}
              max={trace.length}
              value={cursor}
              aria-label="Oś czasu"
              onChange={(e) => {
                pause()
                seek(Number(e.target.value))
              }}
            />
            <span className="step-count">
              {fmt.format(cursor)} / {fmt.format(trace.length)}
            </span>
          </div>
        </div>

        <aside className="panel">
          <AlgorithmInfo info={info} activeLine={activeLine} />
          <button type="button" className="share" onClick={copyLink}>
            {copied ? 'Skopiowano!' : 'Kopiuj link do tego przebiegu'}
          </button>
        </aside>
      </main>

      <footer className="footer">
        <a href="https://github.com/jynq/jyn-algorace">Kod źródłowy na GitHubie ↗</a>
      </footer>
    </div>
  )
}
