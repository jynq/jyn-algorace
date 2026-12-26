import { describe, expect, it } from 'vitest'
import { generateBoard } from '../../core/grid/maps'
import { getPathAlgorithm } from '../../core/grid/registry'
import { FRONTIER, GridTrace, UNSEEN, VISITED } from '../gridTrace'
import { Race } from '../race'

describe('GridTrace', () => {
  const board = generateBoard('maze', 's', 5)
  const trace = new GridTrace(board, getPathAlgorithm('astar').run)

  it('jeden krok to jedno odwiedzone pole, zaczynając od startu', () => {
    trace.seek(0)
    expect(trace.marks[board.start]).toBe(FRONTIER)
    trace.seek(1)
    expect(trace.marks[board.start]).toBe(VISITED)
    trace.seek(20)
    expect(trace.marks.filter((m) => m === VISITED)).toHaveLength(20)
  })

  it('przewijanie wstecz daje ten sam stan co odtwarzanie od początku', () => {
    trace.seek(trace.length)
    trace.seek(17)
    const fresh = new GridTrace(board, getPathAlgorithm('astar').run)
    for (let k = 1; k <= 17; k++) fresh.seek(k)
    expect(trace.marks).toEqual(fresh.marks)
    expect(trace.order).toEqual(fresh.order)
    trace.seek(-3)
    expect(trace.marks.filter((m) => m !== UNSEEN)).toHaveLength(1)
  })

  it('w wyścigu wygrywa ten, kto odwiedził najmniej pól', () => {
    const empty = generateBoard('empty', 's', 0)
    const race = new Race(['bfs', 'astar'].map((id) => new GridTrace(empty, getPathAlgorithm(id).run)))
    expect(race.standings[0].lane).toBe(1)
    race.seek(race.length)
    expect(race.lanes[1].marks[empty.goal]).toBe(VISITED)
  })
})
