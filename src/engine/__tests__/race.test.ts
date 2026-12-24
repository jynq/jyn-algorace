import { describe, expect, it } from 'vitest'
import { generateInput } from '../../core/inputs'
import { getSortAlgorithm } from '../../core/registry'
import { Race } from '../race'
import { SortTrace } from '../trace'

describe('Race', () => {
  const input = generateInput('random', 60, 7)
  const raceOf = (...ids: string[]) => new Race(ids.map((id) => new SortTrace(input, getSortAlgorithm(id).run)))

  it('trwa tak długo jak najwolniejszy zawodnik', () => {
    const race = raceOf('bubble', 'quick')
    const [bubble, quick] = race.lanes
    expect(bubble.length).toBeGreaterThan(quick.length)
    expect(race.length).toBe(bubble.length)
  })

  it('każdy zawodnik wykonuje tyle samo kroków, a kto skończył, czeka na mecie', () => {
    const race = raceOf('bubble', 'quick')
    const [bubble, quick] = race.lanes
    race.seek(100)
    expect([bubble.cursor, quick.cursor]).toEqual([100, 100])
    race.seek(quick.length + 5)
    expect([bubble.cursor, quick.cursor]).toEqual([quick.length + 5, quick.length])
  })

  it('przewijanie wstecz cofa wszystkich, a wyjście poza zakres jest przycinane', () => {
    const race = raceOf('merge', 'heap')
    race.seek(race.length + 1000)
    expect(race.cursor).toBe(race.length)
    race.seek(10)
    expect(race.lanes.map((lane) => lane.cursor)).toEqual([10, 10])
    race.seek(-5)
    expect(race.cursor).toBe(0)
    expect(race.lanes.map((lane) => lane.current.values)).toEqual([input, input])
  })

  it('klasyfikacja idzie od najmniejszej liczby kroków', () => {
    const race = raceOf('bubble', 'quick', 'heap')
    expect(race.standings.map((s) => s.place)).toEqual([1, 2, 3])
    expect(race.standings[0].lane).toBe(1)
    expect(race.standings.map((s) => s.steps)).toEqual(race.lanes.map((l) => l.length).sort((a, b) => a - b))
  })

  it('przy remisie miejsce jest wspólne, a następne przepada', () => {
    const race = raceOf('bubble', 'quick', 'quick')
    expect(race.standings).toMatchObject([
      { lane: 1, place: 1 },
      { lane: 2, place: 1 },
      { lane: 0, place: 3 },
    ])
  })
})
