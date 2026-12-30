import { useEffect } from 'react'
import { version } from '../../package.json'
import { useLanguage } from '../hooks/useLanguage'
import { serializeConfig, type Mode } from '../share/url'
import { GridControls, SortControls } from './Controls'
import { useFormat } from './format'
import { GridView } from './GridView'
import { Preferences } from './Preferences'
import { RaceView } from './RaceView'
import { SingleView } from './SingleView'
import { speedToStepsPerSecond, useAppStore } from './store'

const YEAR = new Date().getFullYear()
const MODES: Mode[] = ['single', 'race', 'grid']

export function App() {
  const store = useAppStore()
  const { text } = useLanguage()
  const { formatInt } = useFormat()
  const { mode } = store
  const speed = store.speeds[mode]

  // Safari allows only 100 replaceState calls per 10 s.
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
          <a className="logo" href="https://jyn.com.pl/" aria-label={text.author}>
            {'<JYN/>'}
          </a>
          <div>
            <h1>
              Algo<span>race</span>
            </h1>
            <p>{text.intro}</p>
          </div>
        </div>
        <Preferences />
        <div className="modes" role="group" aria-label={text.mode}>
          {MODES.map((id) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => store.setMode(id)}>
              {text.modes[id]}
            </button>
          ))}
        </div>
      </header>

      <section className="controls" aria-label={text.settings}>
        {mode === 'grid' ? <GridControls /> : <SortControls />}
        <label>
          {text.speed}: {formatInt(speedToStepsPerSecond(speed))} {mode === 'grid' ? text.cellsPerSecond : text.stepsPerSecond}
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
        <span>
          © {YEAR} Łukasz Filip Jyn. {text.rights} v{version}
        </span>
        <a href="https://github.com/jynq/jyn-algorace">{text.sourceCode} ↗</a>
      </footer>
    </div>
  )
}
