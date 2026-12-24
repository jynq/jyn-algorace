import { formatInt } from './format'
import type { Playback } from './usePlayback'

/** Przyciski odtwarzania i oś czasu, wspólne dla pojedynczego algorytmu i wyścigu. */
export function Transport({ playback }: { playback: Playback }) {
  const { cursor, length, done, playing, togglePlay, jumpTo } = playback
  return (
    <div className="transport">
      <button type="button" onClick={() => jumpTo(0)} aria-label="Na początek">
        ⏮
      </button>
      <button type="button" onClick={() => jumpTo(cursor - 1)} aria-label="Krok wstecz">
        ◂
      </button>
      <button type="button" className="primary" onClick={togglePlay} aria-label={playing ? 'Pauza' : 'Start'}>
        {playing ? '❚❚' : done ? '↺' : '▶'}
      </button>
      <button type="button" onClick={() => jumpTo(cursor + 1)} aria-label="Krok do przodu">
        ▸
      </button>
      <button type="button" onClick={() => jumpTo(length)} aria-label="Na koniec">
        ⏭
      </button>
      <input
        className="timeline"
        type="range"
        min={0}
        max={length}
        value={cursor}
        aria-label="Oś czasu"
        onChange={(e) => jumpTo(Number(e.target.value))}
      />
      <span className="step-count">
        {formatInt(cursor)} / {formatInt(length)}
      </span>
    </div>
  )
}
