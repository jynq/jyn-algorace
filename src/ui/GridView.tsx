import { useMemo, useState } from 'react'
import { EMPTY, MUD, WALL, type Cell } from '../core/grid/board'
import { getPathAlgorithm } from '../core/grid/registry'
import { GridTrace } from '../engine/gridTrace'
import { Race } from '../engine/race'
import { useLanguage } from '../hooks/useLanguage'
import { useFormat } from './format'
import { GridCanvas } from './GridCanvas'
import { Legend } from './Legend'
import { Podium } from './Podium'
import { ShareButton } from './ShareButton'
import { useAppStore } from './store'
import { Transport } from './Transport'
import { usePlayback } from './usePlayback'

const TOOLS = [
  { id: WALL, name: 'wall' },
  { id: MUD, name: 'mud' },
  { id: EMPTY, name: 'eraser' },
] as const

export function GridView() {
  const { text } = useLanguage()
  const { formatClock, formatInt } = useFormat()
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
        <div className="tools" role="group" aria-label={text.tools.label}>
          {TOOLS.map((t) => (
            <button key={t.id} type="button" aria-pressed={tool === t.id} onClick={() => setTool(t.id)}>
              {text.tools[t.name]}
            </button>
          ))}
          <button type="button" disabled={!edited} onClick={() => setGridMap({})}>
            {text.tools.reset}
          </button>
          <span>{text.tools.hint}</span>
        </div>
        <span className="race-clock" title={text.animationTimeHint}>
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
                  <strong className="lane-place">{text.place(place)}</strong>
                )}
              </header>
              <GridCanvas trace={trace} version={trace.cursor} tool={tool} onEdit={editBoard} />
              <p className="lane-counters">
                <span>
                  {text.counters.visited} <b>{formatInt(trace.cursor)}</b>
                </span>
                {finished && trace.route && (
                  <span>
                    {text.counters.routeCost} <b>{formatInt(trace.route.cost)}</b>
                    {extra > 0 && <em> {text.counters.dearer(formatInt(extra))}</em>}
                  </span>
                )}
                {finished && !trace.route && <em>{text.counters.unreachable}</em>}
              </p>
              <p className="lane-description">{text.paths[infos[i].id]}</p>
            </section>
          )
        })}
      </div>
      <Legend kind="grid" />

      {playback.done && reachable && race.lanes.length > 1 && (
        <Podium
          standings={race.standings}
          names={infos.map((info) => info.name)}
          stepsLabel={text.podium.cells}
          bestLabel={text.podium.fewestCells}
        />
      )}

      <div className="race-footer">
        <p>{text.gridRules}</p>
        <ShareButton label={text.share.map} />
      </div>
    </main>
  )
}
