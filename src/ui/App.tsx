import { useEffect, useState } from 'react'
import { INPUT_PATTERNS, type InputPattern } from '../core/inputs'
import { getSortAlgorithm, SORT_ALGORITHMS } from '../core/registry'
import { MAX_SIZE, MIN_SIZE, serializeConfig } from '../share/url'
import { BarsCanvas } from './BarsCanvas'
import { speedToStepsPerSecond, useAppStore } from './store'
import { useSortPlayback } from './useSortPlayback'

const fmt = new Intl.NumberFormat('pl-PL')

export function App() {
  const store = useAppStore()
  const { trace, cursor, playing, togglePlay, pause, stepForward, stepBack, seek } = useSortPlayback()
  const info = getSortAlgorithm(store.algorithm)
  const state = trace.current
  const activeLine = state.last && state.last.t !== 'sorted' ? state.last.line : -1
  const done = cursor >= trace.length
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const query = serializeConfig(store)
    window.history.replaceState(null, '', `${window.location.pathname}${query}`)
  }, [store])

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
    await navigator.clipboard.writeText(window.location.href)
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
          </dl>
          <div className="transport">
            <button type="button" onClick={() => { pause(); seek(0) }} aria-label="Na początek">⏮</button>
            <button type="button" onClick={() => { pause(); stepBack() }} aria-label="Krok wstecz">◂</button>
            <button type="button" className="primary" onClick={togglePlay} aria-label={playing ? 'Pauza' : 'Start'}>
              {playing ? '❚❚' : done ? '↺' : '▶'}
            </button>
            <button type="button" onClick={() => { pause(); stepForward() }} aria-label="Krok do przodu">▸</button>
            <button type="button" onClick={() => { pause(); seek(trace.length) }} aria-label="Na koniec">⏭</button>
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
          <h2>{info.name}</h2>
          <p className="complexity">{info.complexity}</p>
          <p>{info.description}</p>
          <ol className="pseudocode">
            {info.pseudocode.map((line, i) => (
              <li key={i} className={i === activeLine ? 'active' : undefined}>
                <code>{line}</code>
              </li>
            ))}
          </ol>
          <button type="button" className="share" onClick={copyLink}>
            {copied ? 'Skopiowano!' : 'Kopiuj link do tego przebiegu'}
          </button>
        </aside>
      </main>

      <footer className="footer">
        <a href="https://github.com/jynq">GitHub</a> · logika w czystym TypeScripcie, widok na Canvas
      </footer>
    </div>
  )
}
