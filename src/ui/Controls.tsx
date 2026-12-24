import { GRID_SIZES, MAP_KINDS, type GridSize, type MapKind } from '../core/grid/maps'
import { PATH_ALGORITHMS } from '../core/grid/registry'
import { INPUT_PATTERNS, type InputPattern } from '../core/inputs'
import { SORT_ALGORITHMS } from '../core/registry'
import { MAX_RACERS, MAX_SIZE, MIN_RACERS, MIN_SIZE } from '../share/url'
import { useAppStore } from './store'

interface PickerProps {
  label: string
  options: { id: string; name: string }[]
  selected: string[]
  min: number
  max: number
  onToggle: (id: string) => void
}

/** Przyciski wyboru kilku algorytmów. Blokuje te, których zmiana wyszłaby poza dozwoloną liczbę. */
function AlgorithmPicker({ label, options, selected, min, max, onToggle }: PickerProps) {
  return (
    <div className="racers" role="group" aria-label="Wybór algorytmów">
      <span>{label}</span>
      <div>
        {options.map(({ id, name }) => {
          const on = selected.includes(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              disabled={on ? selected.length <= min : selected.length >= max}
              onClick={() => onToggle(id)}
            >
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface SelectProps<T extends string> {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (value: T) => void
}

function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function SeedInput({ value, title, onChange }: { value: number; title: string; onChange: (seed: number) => void }) {
  return (
    <label>
      Ziarno
      <span className="seed">
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
        />
        <button type="button" onClick={() => onChange(Math.floor(Math.random() * 100000))} title={title}>
          Losuj
        </button>
      </span>
    </label>
  )
}

/** Ustawienia sortowania: jeden algorytm albo zawodnicy wyścigu, dane i ich rozmiar. */
export function SortControls() {
  const store = useAppStore()
  return (
    <>
      {store.mode === 'race' ? (
        <AlgorithmPicker
          label={`Zawodnicy: ${store.racers.length} z ${MAX_RACERS} (co najmniej ${MIN_RACERS})`}
          options={SORT_ALGORITHMS}
          selected={store.racers}
          min={MIN_RACERS}
          max={MAX_RACERS}
          onToggle={store.toggleRacer}
        />
      ) : (
        <Select
          label="Algorytm"
          value={store.algorithm}
          options={SORT_ALGORITHMS.map((a) => ({ id: a.id, label: a.name }))}
          onChange={store.setAlgorithm}
        />
      )}
      <Select<InputPattern> label="Dane" value={store.pattern} options={INPUT_PATTERNS} onChange={store.setPattern} />
      <label>
        Rozmiar: {store.size}
        <input
          type="range"
          min={MIN_SIZE}
          max={MAX_SIZE}
          value={store.size}
          onChange={(e) => store.setSize(Number(e.target.value))}
        />
      </label>
      <SeedInput value={store.seed} title="Nowe dane" onChange={store.setSeed} />
    </>
  )
}

/** Ustawienia siatki: algorytmy i mapa. */
export function GridControls() {
  const { grid, toggleGridAlgorithm, setGridMap } = useAppStore()
  return (
    <>
      <AlgorithmPicker
        label="Algorytmy"
        options={PATH_ALGORITHMS}
        selected={grid.algorithms}
        min={1}
        max={PATH_ALGORITHMS.length}
        onToggle={toggleGridAlgorithm}
      />
      <Select<MapKind> label="Mapa" value={grid.map} options={MAP_KINDS} onChange={(map) => setGridMap({ map })} />
      <Select<GridSize> label="Rozmiar" value={grid.size} options={GRID_SIZES} onChange={(size) => setGridMap({ size })} />
      <SeedInput value={grid.seed} title="Nowa mapa" onChange={(seed) => setGridMap({ seed })} />
    </>
  )
}
