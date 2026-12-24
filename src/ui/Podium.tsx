import { useEffect, useRef } from 'react'
import type { Standing } from '../engine/race'
import { formatInt } from './format'

interface Props {
  standings: readonly Standing[]
  /** Nazwy zawodników według indeksu toru. */
  names: string[]
  /** Co liczy krok, np. „kroki” albo „odwiedzone pola”. */
  stepsLabel: string
  bestLabel: string
}

/** Wynik wyścigu. W HTML kolejność miejsc, na ekranie zwycięzca stoi w środku (kolejność w CSS). */
export function Podium({ standings, names, stepsLabel, bestLabel }: Props) {
  const best = standings[0].steps

  // Podium pojawia się pod torami, często poza ekranem, więc przewijamy do niego na mecie.
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' })
  }, [])

  return (
    <section ref={ref} className="podium" aria-label="Podium">
      <ol>
        {standings.map(({ lane, steps, place }) => (
          <li key={lane} data-place={place}>
            <strong>{names[lane]}</strong>
            <span>
              {stepsLabel}: {formatInt(steps)}
            </span>
            <span className="podium-ratio">
              {steps === best
                ? bestLabel
                : `${(steps / best).toLocaleString('pl-PL', { maximumFractionDigits: steps < best * 1.1 ? 2 : 1 })}× tyle co zwycięzca`}
            </span>
            <div className="podium-block">{place}</div>
          </li>
        ))}
      </ol>
    </section>
  )
}
