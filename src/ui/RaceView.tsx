import { useMemo } from 'react'
import { generateInput } from '../core/inputs'
import { getSortAlgorithm } from '../core/registry'
import { Race } from '../engine/race'
import { SortTrace } from '../engine/trace'
import { BarsCanvas } from './BarsCanvas'
import { useLanguage } from '../hooks/useLanguage'
import { useFormat } from './format'
import { Legend } from './Legend'
import { Podium } from './Podium'
import { ShareButton } from './ShareButton'
import { useAppStore } from './store'
import { Transport } from './Transport'
import { usePlayback } from './usePlayback'

export function RaceView() {
  const { text } = useLanguage()
  const { formatClock, formatInt } = useFormat()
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
        <span className="race-clock" title={text.animationTimeHint}>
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
                {finished && <strong className="lane-place">{text.place(place)}</strong>}
              </header>
              <BarsCanvas state={trace.current} maxValue={size} version={trace.cursor} />
              <progress value={trace.cursor} max={trace.length} aria-label={text.progress(infos[i].name)} />
              <p className="lane-counters">
                <span>
                  {text.counters.steps} <b>{formatInt(trace.cursor)}</b>
                </span>
                <span>
                  {text.counters.comparisons} <b>{formatInt(comparisons)}</b>
                </span>
                <span>
                  {text.counters.writes} <b>{formatInt(writes)}</b>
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
          stepsLabel={text.podium.steps}
          bestLabel={text.podium.fewestSteps}
        />
      )}

      <div className="race-footer">
        <p>{text.raceRules}</p>
        <ShareButton label={text.share.race} />
      </div>
    </main>
  )
}
