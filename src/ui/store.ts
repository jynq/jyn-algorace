import { create } from 'zustand'
import type { InputPattern } from '../core/inputs'
import { parseConfig, type ShareableConfig } from '../share/url'

interface AppStore extends ShareableConfig {
  /** Pozycja suwaka prędkości 0..100, przeliczana logarytmicznie na 1..1000 kroków/s. */
  speed: number
  setAlgorithm: (algorithm: string) => void
  setPattern: (pattern: InputPattern) => void
  setSize: (size: number) => void
  setSeed: (seed: number) => void
  setSpeed: (speed: number) => void
}

export const useAppStore = create<AppStore>((set) => ({
  ...parseConfig(typeof window === 'undefined' ? '' : window.location.search),
  speed: 50,
  setAlgorithm: (algorithm) => set({ algorithm }),
  setPattern: (pattern) => set({ pattern }),
  setSize: (size) => set({ size }),
  setSeed: (seed) => set({ seed }),
  setSpeed: (speed) => set({ speed }),
}))

export function speedToStepsPerSecond(speed: number): number {
  return Math.max(1, Math.round(10 ** ((speed / 100) * 3)))
}
