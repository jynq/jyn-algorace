import { useEffect, useRef } from 'react'
import type { Standing } from '../engine/race'
import { useLanguage } from '../hooks/useLanguage'
import { useFormat } from './format'

interface Props {
  standings: readonly Standing[]
  names: string[]
  stepsLabel: string
  bestLabel: string
}

export function Podium({ standings, names, stepsLabel, bestLabel }: Props) {
  const { text } = useLanguage()
  const { decimal, formatInt } = useFormat()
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
                : text.podium.ratio(decimal(steps / best, steps < best * 1.1 ? 2 : 1))}
            </span>
            <div className="podium-block">{place}</div>
          </li>
        ))}
      </ol>
    </section>
  )
}
