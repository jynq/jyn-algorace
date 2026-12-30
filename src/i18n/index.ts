import { en } from './locales/en'
import { pl, type Messages } from './locales/pl'

export type { Messages }

export const messages = { pl, en } satisfies Record<string, Messages>
export type Language = keyof typeof messages
export const LANGUAGES = Object.keys(messages) as Language[]

export const isLanguage = (value: unknown): value is Language => LANGUAGES.includes(value as Language)

export function detectLanguage(preferred: readonly string[]): Language {
  return preferred.map((tag) => tag.slice(0, 2).toLowerCase()).find(isLanguage) ?? 'en'
}
