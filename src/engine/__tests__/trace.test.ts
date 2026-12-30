import { describe, expect, it } from 'vitest'
import { generateInput } from '../../core/inputs'
import { getSortAlgorithm } from '../../core/registry'
import { Player } from '../player'
import { SortTrace } from '../trace'

describe('SortTrace', () => {
  const input = generateInput('random', 120, 3)
  const trace = new SortTrace(input, getSortAlgorithm('bubble').run)

  it('does not change the input', () => {
    expect(trace.input).toEqual(generateInput('random', 120, 3))
  })

  it('seeking back gives the same state as replaying from the start', () => {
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

  it('the array is sorted at the end', () => {
    trace.seek(trace.length)
    expect(trace.current.values).toEqual(input.slice().sort((a, b) => a - b))
  })
})

describe('Player', () => {
  it('gives 30 steps in 60 frames at 30 steps per second', () => {
    const player = new Player(30)
    player.play()
    let total = 0
    for (let f = 0; f < 60; f++) total += player.tick(1000 / 60)
    expect(total).toBeGreaterThanOrEqual(29)
    expect(total).toBeLessThanOrEqual(30)
  })

  it('covers many steps in one frame at 1000 steps per second', () => {
    const player = new Player(1000)
    player.play()
    expect(player.tick(16)).toBe(16)
  })

  it('gives no steps while paused', () => {
    const player = new Player(1000)
    expect(player.tick(16)).toBe(0)
  })
})
