import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { generateInput, INPUT_PATTERNS } from '../inputs'
import { SORT_ALGORITHMS } from '../registry'
import { applySortEvent, initialSortState } from '../../engine/sortState'

const byNumber = (a: number, b: number) => a - b

describe.each(SORT_ALGORITHMS)('$name', ({ run, pseudocode }) => {
  it('sortuje dowolną tablicę, a odtworzenie zdarzeń daje ten sam wynik', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 1, max: 50 }), { maxLength: 60 }), (input) => {
        const working = input.slice()
        const state = initialSortState(input)
        for (const e of run(working)) {
          if (e.t !== 'sorted') expect(e.line).toBeLessThan(pseudocode.length)
          applySortEvent(state, e)
        }
        const expected = input.slice().sort(byNumber)
        expect(working).toEqual(expected)
        expect(state.values).toEqual(expected)
        expect(Array.from(state.sorted).every((s) => s === 1)).toBe(true)
      }),
    )
  })

  it.each(INPUT_PATTERNS)('radzi sobie ze wzorcem $label', ({ id }) => {
    const input = generateInput(id, 100, 7)
    const working = input.slice()
    for (const _ of run(working)) void _
    expect(working).toEqual(input.slice().sort(byNumber))
  })
})

describe('generateInput', () => {
  it('jest deterministyczne dla tego samego ziarna', () => {
    expect(generateInput('random', 50, 42)).toEqual(generateInput('random', 50, 42))
    expect(generateInput('random', 50, 42)).not.toEqual(generateInput('random', 50, 43))
  })

  it.each(INPUT_PATTERNS)('$label zwraca n wartości z zakresu 1..n', ({ id }) => {
    for (const n of [2, 3, 10, 101]) {
      const values = generateInput(id, n, 1)
      expect(values).toHaveLength(n)
      for (const v of values) {
        expect(v).toBeGreaterThanOrEqual(1)
        expect(v).toBeLessThanOrEqual(n)
      }
    }
  })
})
