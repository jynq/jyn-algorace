import { useEffect } from 'react'
import { INPUT_PATTERNS, type InputPattern } from '../core/inputs'
import { SORT_ALGORITHMS } from '../core/registry'
import { MAX_RACERS, MAX_SIZE, MIN_RACERS, MIN_SIZE, serializeConfig, type Mode } from '../share/url'
import { formatInt } from './format'
import { RaceView } from './RaceView'
import { SingleView } from './SingleView'
import { speedToStepsPerSecond, useAppStore } from './store'

const MODES: { id: Mode; label: string }[] = [
  { id: 'single', label: 'Jeden algorytm' },
  { id: 'race', label: 'Wyścig' },
]

export function App() {
  const store = useAppStore()
  const { mode, racers } = store
  const speed = store.speeds[mode]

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

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>
            Algo<span>race</span>
          </h1>
          <p>Algorytmy sortowania krok po kroku. Spacja: start/pauza, strzałki: krok.</p>
        </div>
        <div className="modes" role="group" aria-label="Tryb">
          {MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => store.setMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <section className="controls" aria-label="Ustawienia">
        {mode === 'single' ? (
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
        ) : (
          <div className="racers" role="group" aria-label="Zawodnicy">
            <span>
              Zawodnicy: {racers.length} z {MAX_RACERS} (co najmniej {MIN_RACERS})
            </span>
            <div>
              {SORT_ALGORITHMS.map((a) => {
                const selected = racers.includes(a.id)
                return (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={selected}
                    disabled={selected ? racers.length <= MIN_RACERS : racers.length >= MAX_RACERS}
                    onClick={() => store.toggleRacer(a.id)}
                  >
                    {a.name}
                  </button>
                )
              })}
            </div>
          </div>
        )}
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
          Prędkość: {formatInt(speedToStepsPerSecond(speed))} kroków/s
          <input
            type="range"
            min={0}
            max={100}
            value={speed}
            onChange={(e) => store.setSpeed(Number(e.target.value))}
          />
        </label>
      </section>

      {mode === 'single' ? <SingleView /> : <RaceView />}

      <footer className="footer">
        <a href="https://github.com/jynq/jyn-algorace">Kod źródłowy na GitHubie ↗</a>
      </footer>
    </div>
  )
}
