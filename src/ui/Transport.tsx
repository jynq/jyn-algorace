import { useLanguage } from '../hooks/useLanguage'
import { useFormat } from './format'
import type { Playback } from './usePlayback'

export function Transport({ playback }: { playback: Playback }) {
  const { cursor, length, done, playing, togglePlay, jumpTo } = playback
  const { transport: text } = useLanguage().text
  const { formatInt } = useFormat()
  return (
    <div className="transport">
      <button type="button" onClick={() => jumpTo(0)} aria-label={text.toStart}>
        ⏮
      </button>
      <button type="button" onClick={() => jumpTo(cursor - 1)} aria-label={text.back}>
        ◂
      </button>
      <button type="button" className="primary" onClick={togglePlay} aria-label={playing ? text.pause : text.play}>
        {playing ? '❚❚' : done ? '↺' : '▶'}
      </button>
      <button type="button" onClick={() => jumpTo(cursor + 1)} aria-label={text.forward}>
        ▸
      </button>
      <button type="button" onClick={() => jumpTo(length)} aria-label={text.toEnd}>
        ⏭
      </button>
      <input
        className="timeline"
        type="range"
        min={0}
        max={length}
        value={cursor}
        aria-label={text.timeline}
        onChange={(e) => jumpTo(Number(e.target.value))}
      />
      <span className="step-count">
        {formatInt(cursor)} / {formatInt(length)}
      </span>
    </div>
  )
}
