import { create } from 'zustand'
import type { Board } from '../core/grid/board'
import { generateBoard } from '../core/grid/maps'
import type { InputPattern } from '../core/inputs'
import type { GridConfig } from '../share/gridUrl'
import { parseConfig, toggleRacer, type Mode, type ShareableConfig } from '../share/url'

interface AppStore extends ShareableConfig {
  /**
   * Pozycja suwaka prędkości 0..100, przeliczana logarytmicznie na 1..1000 kroków/s.
   * Osobna dla każdego trybu: wyścig trwa tyle, co najwolniejszy algorytm, więc startuje szybciej.
   */
  speeds: Record<Mode, number>
  setMode: (mode: Mode) => void
  setAlgorithm: (algorithm: string) => void
  toggleRacer: (id: string) => void
  setPattern: (pattern: InputPattern) => void
  setSize: (size: number) => void
  setSeed: (seed: number) => void
  setSpeed: (speed: number) => void
  toggleGridAlgorithm: (id: string) => void
  /** Generuje mapę od nowa, więc usuwa ręczne zmiany. */
  setGridMap: (change: Partial<Pick<GridConfig, 'map' | 'size' | 'seed'>>) => void
  editBoard: (edit: (board: Board) => Board) => void
}

export const useAppStore = create<AppStore>((set) => ({
  ...parseConfig(typeof window === 'undefined' ? '' : window.location.search),
  speeds: { single: 50, race: 80, grid: 65 },
  setMode: (mode) => set({ mode }),
  setAlgorithm: (algorithm) => set({ algorithm }),
  toggleRacer: (id) => set((s) => ({ racers: toggleRacer(s.racers, id) })),
  setPattern: (pattern) => set({ pattern }),
  setSize: (size) => set({ size }),
  setSeed: (seed) => set({ seed }),
  setSpeed: (speed) => set((s) => ({ speeds: { ...s.speeds, [s.mode]: speed } })),
  toggleGridAlgorithm: (id) =>
    set((s) => ({ grid: { ...s.grid, algorithms: toggleRacer(s.grid.algorithms, id, 1) } })),
  setGridMap: (change) =>
    set((s) => {
      const grid = { ...s.grid, ...change }
      return { grid: { ...grid, board: generateBoard(grid.map, grid.size, grid.seed), edited: false } }
    }),
  editBoard: (edit) =>
    set((s) => {
      const board = edit(s.grid.board)
      return board === s.grid.board ? s : { grid: { ...s.grid, board, edited: true } }
    }),
}))

export function speedToStepsPerSecond(speed: number): number {
  return Math.max(1, Math.round(10 ** ((speed / 100) * 3)))
}
