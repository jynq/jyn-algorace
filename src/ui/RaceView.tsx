import { useMemo } from 'react'
import { generateInput } from '../core/inputs'
import { getSortAlgorithm } from '../core/registry'
import { Race } from '../engine/race'
import { SortTrace } from '../engine/trace'
import { BarsCanvas } from './BarsCanvas'
import { formatClock, formatInt } from './format'
import { Legend } from './Legend'
import { Podium } from './Podium'
import { ShareButton } from './ShareButton'
import { useAppStore } from './store'
import { Transport } from './Transport'
import { usePlayback } from './usePlayback'

/** Wyścig 2–4 algorytmów na tych samych danych, ze wspólnym sterowaniem. */
export function RaceView() {
  const { racers, pattern, size, seed } = useAppStore()
  const infos = useMemo(() => racers.map(getSortAlgorithm), [racers])
  const race = useMemo(() => {
    const input = generateInput(pattern, size, seed)
    return new Race(infos.map((info) => new SortTrace(input, info.run)))
  }, [infos, pattern, size, seed])
  const playback = usePlayback(race)

  return (
    <main className="viz">
      <Transport playback={playback} />
      <div className="race-status">
        <Legend />
        <span className="race-clock" title="Czas od startu animacji przy wybranej prędkości">
          {formatClock(playback.animationMs)}
        </span>
      </div>

      <div className="lanes">
        {race.lanes.map((trace, i) => {
          const finished = playback.cursor >= trace.length
          const place = race.standings.find((s) => s.lane === i)!.place
          const { comparisons, writes } = trace.current.counters
          return (
            <section key={infos[i].id} className="lane" data-place={finished ? place : undefined}>
              <header>
                <h2>{infos[i].name}</h2>
                <span className="lane-complexity">{infos[i].complexity}</span>
                {finished && <strong className="lane-place">{place}. miejsce</strong>}
              </header>
              <BarsCanvas state={trace.current} maxValue={size} version={trace.cursor} />
              <progress value={trace.cursor} max={trace.length} aria-label={`Postęp: ${infos[i].name}`} />
              <p className="lane-counters">
                <span>
                  Kroki <b>{formatInt(trace.cursor)}</b>
                </span>
                <span>
                  Porównania <b>{formatInt(comparisons)}</b>
                </span>
                <span>
                  Zapisy <b>{formatInt(writes)}</b>
                </span>
              </p>
            </section>
          )
        })}
      </div>

      {playback.done && (
        <Podium
          standings={race.standings}
          names={infos.map((info) => info.name)}
          stepsLabel="kroki"
          bestLabel="najmniej kroków"
        />
      )}

      <div className="race-footer">
        <p>
          Każdy algorytm wykonuje tyle samo kroków na sekundę. Krok to jedno porównanie, zamiana, zapis albo
          oznaczenie elementu jako gotowego, więc wygrywa ten, kto potrzebuje ich najmniej.
        </p>
        <ShareButton label="Kopiuj link do tego wyścigu" />
      </div>
    </main>
  )
}
