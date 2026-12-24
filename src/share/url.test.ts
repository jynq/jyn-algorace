import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG, parseConfig, serializeConfig, toggleRacer, type ShareableConfig } from './url'

describe('stan w URL', () => {
  it('zapis i odczyt dają tę samą konfigurację', () => {
    const config: ShareableConfig = { ...DEFAULT_CONFIG, algorithm: 'heap', pattern: 'organ', size: 123, seed: 9 }
    expect(parseConfig(serializeConfig(config))).toEqual(config)
  })

  it('zastępuje błędne wartości domyślnymi', () => {
    expect(parseConfig('?algo=nope&data=xyz&n=99999&seed=-1')).toEqual(DEFAULT_CONFIG)
  })

  it('stary link otwiera pojedynczy algorytm, a jego zapis się nie zmienia', () => {
    const link = '?algo=heap&data=random&n=80&seed=42'
    const config = parseConfig(link)
    expect(config).toMatchObject({ mode: 'single', algorithm: 'heap' })
    expect(serializeConfig(config)).toBe(link)
  })

  it('link do wyścigu zachowuje zawodników i ich kolejność', () => {
    const config: ShareableConfig = { ...DEFAULT_CONFIG, mode: 'race', racers: ['heap', 'bubble', 'merge'] }
    expect(serializeConfig(config)).toBe('?race=heap,bubble,merge&data=random&n=80&seed=42')
    expect(parseConfig(serializeConfig(config))).toEqual(config)
  })

  it('pomija nieznanych i powtórzonych zawodników, zostawia najwyżej czterech', () => {
    expect(parseConfig('?race=heap,nope,heap,quick,merge,bubble,insertion').racers).toEqual([
      'heap',
      'quick',
      'merge',
      'bubble',
    ])
  })

  it('wyścig z mniej niż dwoma poprawnymi zawodnikami to zwykły widok', () => {
    expect(parseConfig('?race=heap,nope')).toEqual(DEFAULT_CONFIG)
  })
})

describe('wybór zawodników', () => {
  it('dodaje na koniec i usuwa', () => {
    expect(toggleRacer(['quick', 'merge'], 'heap')).toEqual(['quick', 'merge', 'heap'])
    expect(toggleRacer(['quick', 'merge', 'heap'], 'merge')).toEqual(['quick', 'heap'])
  })

  it('pilnuje zakresu od 2 do 4', () => {
    const two = ['quick', 'merge']
    const four = ['quick', 'merge', 'heap', 'bubble']
    expect(toggleRacer(two, 'quick')).toEqual(two)
    expect(toggleRacer(four, 'insertion')).toEqual(four)
  })
})
