import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG, parseConfig, serializeConfig } from './url'

describe('stan w URL', () => {
  it('zapis i odczyt dają tę samą konfigurację', () => {
    const config = { algorithm: 'heap', pattern: 'organ' as const, size: 123, seed: 9 }
    expect(parseConfig(serializeConfig(config))).toEqual(config)
  })

  it('zastępuje błędne wartości domyślnymi', () => {
    expect(parseConfig('?algo=nope&data=xyz&n=99999&seed=-1')).toEqual(DEFAULT_CONFIG)
  })
})
