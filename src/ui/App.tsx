import { useEffect } from 'react'
import { serializeConfig, type Mode } from '../share/url'
import { GridControls, SortControls } from './Controls'
import { formatInt } from './format'
import { GridView } from './GridView'
import { RaceView } from './RaceView'
import { SingleView } from './SingleView'
import { speedToStepsPerSecond, useAppStore } from './store'

const MODES: { id: Mode; label: string }[] = [
  { id: 'single', label: 'Jeden algorytm' },
  { id: 'race', label: 'Wyścig' },
  { id: 'grid', label: 'Szukanie drogi' },
]

export function App() {
  const store = useAppStore()
  const { mode } = store
  const speed = store.speeds[mode]

  // Safari allows only 100 replaceState calls per 10 s, and a slider changes the query on every move.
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
        <div className="brand">
          <a className="logo" href="https://jyn.com.pl" aria-label="JYN, strona autora">
            {'<JYN/>'}
          </a>
          <div>
            <h1>
              Algo<span>race</span>
            </h1>
            <p>Sortowanie i szukanie drogi krok po kroku. Spacja: start/pauza, strzałki: krok.</p>
          </div>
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
        {mode === 'grid' ? <GridControls /> : <SortControls />}
        <label>
          Prędkość: {formatInt(speedToStepsPerSecond(speed))} {mode === 'grid' ? 'pól/s' : 'kroków/s'}
          <input
            type="range"
            min={0}
            max={100}
            value={speed}
            onChange={(e) => store.setSpeed(Number(e.target.value))}
          />
        </label>
      </section>

      {mode === 'single' && <SingleView />}
      {mode === 'race' && <RaceView />}
      {mode === 'grid' && <GridView />}

      <footer className="footer">
        <a href="https://github.com/jynq/jyn-algorace">Kod źródłowy na GitHubie ↗</a>
      </footer>
    </div>
  )
}
