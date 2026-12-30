import { useSyncExternalStore } from 'react'
import { detectLanguage, isLanguage, messages, type Language } from '../i18n'

const STORAGE_KEY = 'jyn-language'
const listeners = new Set<() => void>()

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLanguage(saved)) return saved
  } catch {
    // Storage can be blocked; the choice then lasts until reload.
  }
  return detectLanguage(navigator.languages)
}

let current = initialLanguage()

function updatePage() {
  const { title, description } = messages[current].meta
  document.documentElement.lang = current
  document.title = title
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
}
updatePage()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setLanguage(next: Language) {
  current = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Storage can be blocked; the choice then lasts until reload.
  }
  updatePage()
  listeners.forEach((listener) => listener())
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, () => current)
  return { language, text: messages[language] }
}
