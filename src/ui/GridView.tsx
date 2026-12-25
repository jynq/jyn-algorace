import { useMemo, useState } from 'react'
import { EMPTY, MUD, WALL, type Cell } from '../core/grid/board'
import { getPathAlgorithm } from '../core/grid/registry'
import { GridTrace } from '../engine/gridTrace'
import { Race } from '../engine/race'
import { formatClock, formatInt } from './format'
import { GridCanvas } from './GridCanvas'
import { Legend } from './Legend'
import { Podium } from './Podium'
import { ShareButton } from './ShareButton'
import { useAppStore } from './store'
import { Transport } from './Transport'
import { usePlayback } from './usePlayback'

const TOOLS: { id: Cell; label: string }[] = [
  { id: WALL, label: 'Ściana' },
  { id: MUD, label: 'Błoto' },
  { id: EMPTY, label: 'Gumka' },
]

/** A*, Dijkstra and BFS look for a route on the same map, which can be edited with the mouse. */
export function GridView() {
  const { algorithms, board, edited } = useAppStore((s) => s.grid)
  const editBoard = useAppStore((s) => s.editBoard)
  const setGridMap = useAppStore((s) => s.setGridMap)
  const [tool, setTool] = useState<Cell>(WALL)
  const infos = useMemo(() => algorithms.map(getPathAlgorithm), [algorithms])
  const race = useMemo(() => new Race(infos.map((info) => new GridTrace(board, info.run))), [infos, board])
  const playback = usePlayback(race)
  const cheapest = Math.min(...race.lanes.map((lane) => lane.route?.cost ?? Infinity))
  const reachable = cheapest < Infinity

  return (
    <main className="viz">
      <Transport playback={playback} />
      <div className="race-status">
        <div className="tools" role="group" aria-label="Rysowanie">
          {TOOLS.map((t) => (
            <button key={t.id} type="button" aria-pressed={tool === t.id} onClick={() => setTool(t.id)}>
              {t.label}
            </button>
          ))}
          <button type="button" disabled={!edited} onClick={() => setGridMap({})}>
            Cofnij zmiany
          </button>
          <span>Rysuj po mapie. Start i cel można przeciągać.</span>
        </div>
        <span className="race-clock" title="Czas od startu animacji przy wybranej prędkości">
          {formatClock(playback.animationMs)}
        </span>
      </div>

      <div className="lanes grid-lanes">
        {race.lanes.map((trace, i) => {
          const finished = playback.cursor >= trace.length
          const place = race.standings.find((s) => s.lane === i)!.place
          const extra = (trace.route?.cost ?? 0) - cheapest
          return (
            <section
              key={infos[i].id}
              className="lane"
              data-place={finished && reachable && race.lanes.length > 1 ? place : undefined}
            >
              <header>
                <h2>{infos[i].name}</h2>
                {finished && race.lanes.length > 1 && reachable && (
                  <strong className="lane-place">{place}. miejsce</strong>
                )}
              </header>
              <GridCanvas trace={trace} version={trace.cursor} tool={tool} onEdit={editBoard} />
              <p className="lane-counters">
                <span>
                  Odwiedzone pola <b>{formatInt(trace.cursor)}</b>
                </span>
                {finished && trace.route && (
                  <span>
                    Koszt drogi <b>{formatInt(trace.route.cost)}</b>
                    {extra > 0 && <em> (o {formatInt(extra)} drożej niż najtańsza)</em>}
                  </span>
                )}
                {finished && !trace.route && <em>Do celu nie da się dojść</em>}
              </p>
              <p className="lane-description">{infos[i].description}</p>
            </section>
          )
        })}
      </div>
      <Legend kind="grid" />

      {playback.done && reachable && race.lanes.length > 1 && (
        <Podium
          standings={race.standings}
          names={infos.map((info) => info.name)}
          stepsLabel="odwiedzone pola"
          bestLabel="najmniej pól"
        />
      )}

      <div className="race-footer">
        <p>
          Każdy algorytm odwiedza tyle samo pól na sekundę, a wygrywa ten, kto dotrze do celu po najmniejszej ich
          liczbie. Wejście na zwykłe pole kosztuje 1, a na błoto 5, więc szybki wynik nie zawsze oznacza najtańszą
          drogę.
        </p>
        <ShareButton label="Kopiuj link do tej mapy" />
      </div>
    </main>
  )
}
