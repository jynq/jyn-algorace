import { describe, expect, it } from 'vitest'
import { generateInput } from '../../core/inputs'
import { getSortAlgorithm } from '../../core/registry'
import { Player } from '../player'
import { SortTrace } from '../trace'

describe('SortTrace', () => {
  const input = generateInput('random', 120, 3)
  const trace = new SortTrace(input, getSortAlgorithm('bubble').run)

  it('nie zmienia danych wejściowych', () => {
    expect(trace.input).toEqual(generateInput('random', 120, 3))
  })

  it('przewijanie wstecz daje ten sam stan co odtwarzanie od początku', () => {
    const targets = [trace.length, 1234, 501, 500, 499, 0, 7000, 3]
    for (const target of targets) {
      trace.seek(target)
      const fresh = new SortTrace(input, getSortAlgorithm('bubble').run)
      for (let k = 1; k <= target; k++) fresh.seek(k)
      expect(trace.current.values).toEqual(fresh.current.values)
      expect(trace.current.counters).toEqual(fresh.current.counters)
      expect(Array.from(trace.current.sorted)).toEqual(Array.from(fresh.current.sorted))
      expect(trace.cursor).toBe(target)
    }
  })

  it('na końcu tablica jest posortowana', () => {
    trace.seek(trace.length)
    expect(trace.current.values).toEqual(input.slice().sort((a, b) => a - b))
  })
})

describe('Player', () => {
  it('przy 30 krokach na sekundę daje 30 kroków w 60 klatkach', () => {
    const player = new Player(30)
    player.play()
    let total = 0
    for (let f = 0; f < 60; f++) total += player.tick(1000 / 60)
    expect(total).toBeGreaterThanOrEqual(29)
    expect(total).toBeLessThanOrEqual(30)
  })

  it('przy 1000 krokach na sekundę jedna klatka obejmuje wiele kroków', () => {
    const player = new Player(1000)
    player.play()
    expect(player.tick(16)).toBe(16)
  })

  it('w pauzie nie daje kroków', () => {
    const player = new Player(1000)
    expect(player.tick(16)).toBe(0)
  })
})
