import { useEffect, useRef } from 'react'
import type { Standing } from '../engine/race'
import { formatInt } from './format'

interface Props {
  standings: readonly Standing[]
  names: string[]
  stepsLabel: string
  bestLabel: string
}

export function Podium({ standings, names, stepsLabel, bestLabel }: Props) {
  const best = standings[0].steps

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
