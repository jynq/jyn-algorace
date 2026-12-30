import { describe, expect, it } from 'vitest'
import { MUD, paintCell, WALL } from '../core/grid/board'
import { generateBoard } from '../core/grid/maps'
import { DEFAULT_CONFIG, parseConfig, serializeConfig, toggleRacer, type ShareableConfig } from './url'

describe('state in the URL', () => {
  it('writing and reading give the same configuration', () => {
    const config: ShareableConfig = { ...DEFAULT_CONFIG, algorithm: 'heap', pattern: 'organ', size: 123, seed: 9 }
    expect(parseConfig(serializeConfig(config))).toEqual(config)
  })

  it('replaces invalid values with defaults', () => {
    expect(parseConfig('?algo=nope&data=xyz&n=99999&seed=-1')).toEqual(DEFAULT_CONFIG)
  })

  it('an old link opens a single algorithm and serializes unchanged', () => {
    const link = '?algo=heap&data=random&n=80&seed=42'
    const config = parseConfig(link)
    expect(config).toMatchObject({ mode: 'single', algorithm: 'heap' })
    expect(serializeConfig(config)).toBe(link)
  })

  it('a race link keeps the racers and their order', () => {
    const config: ShareableConfig = { ...DEFAULT_CONFIG, mode: 'race', racers: ['heap', 'bubble', 'merge'] }
    expect(serializeConfig(config)).toBe('?race=heap,bubble,merge&data=random&n=80&seed=42')
    expect(parseConfig(serializeConfig(config))).toEqual(config)
  })

  it('skips unknown and repeated racers and keeps at most four', () => {
    expect(parseConfig('?race=heap,nope,heap,quick,merge,bubble,insertion').racers).toEqual([
      'heap',
      'quick',
      'merge',
      'bubble',
    ])
  })

  it('a race with fewer than two valid racers is the single view', () => {
    expect(parseConfig('?race=heap,nope')).toEqual(DEFAULT_CONFIG)
  })
})

describe('grid in the URL', () => {
  const grid: ShareableConfig = {
    ...DEFAULT_CONFIG,
    mode: 'grid',
    grid: {
      algorithms: ['astar', 'bfs'],
      map: 'mud',
      size: 's',
      seed: 7,
      board: generateBoard('mud', 's', 7),
      edited: false,
    },
  }

  it('a generated map is a short link', () => {
    expect(serializeConfig(grid)).toBe('?path=astar,bfs&map=mud&size=s&seed=7')
    expect(parseConfig(serializeConfig(grid))).toEqual(grid)
  })

  it('an edited map comes back cell for cell', () => {
    let board = paintCell(paintCell(grid.grid.board, 0, WALL), 22, MUD)
    board = { ...board, start: 5, cells: board.cells.slice() }
    board.cells[5] = 0
    const config = { ...grid, grid: { ...grid.grid, board, edited: true } }
    expect(parseConfig(serializeConfig(config))).toEqual(config)
  })

  it('replaces a damaged drawing with the map from the seed', () => {
    const base = serializeConfig(grid)
    for (const bad of ['&cells=!!!&from=1&to=2', '&cells=AAAA&from=1&to=2', '&cells=&from=x']) {
      expect(parseConfig(base + bad)).toEqual(grid)
    }
    const good = serializeConfig({ ...grid, grid: { ...grid.grid, edited: true } })
    expect(parseConfig(good.replace(/from=\d+/, 'from=99999'))).toEqual(grid)
  })
})

describe('racer selection', () => {
  it('adds at the end and removes', () => {
    expect(toggleRacer(['quick', 'merge'], 'heap')).toEqual(['quick', 'merge', 'heap'])
    expect(toggleRacer(['quick', 'merge', 'heap'], 'merge')).toEqual(['quick', 'heap'])
  })

  it('keeps between 2 and 4 racers', () => {
    const two = ['quick', 'merge']
    const four = ['quick', 'merge', 'heap', 'bubble']
    expect(toggleRacer(two, 'quick')).toEqual(two)
    expect(toggleRacer(four, 'insertion')).toEqual(four)
  })

  it('one algorithm is enough on the grid', () => {
    expect(toggleRacer(['astar', 'bfs'], 'bfs', 1)).toEqual(['astar'])
    expect(toggleRacer(['astar'], 'astar', 1)).toEqual(['astar'])
  })
})
