import { describe, expect, it } from 'vitest'
import { detectLanguage, messages } from './index'

const shape = (value: unknown): unknown =>
  typeof value === 'object' && value !== null
    ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]))
    : typeof value

describe('translations', () => {
  it('picks the first supported language and falls back to English', () => {
    expect(detectLanguage(['de-DE', 'pl-PL', 'en-GB'])).toBe('pl')
    expect(detectLanguage(['de-DE'])).toBe('en')
  })

  it('have the same keys in every language', () => {
    expect(shape(messages.en)).toEqual(shape(messages.pl))
  })
})
