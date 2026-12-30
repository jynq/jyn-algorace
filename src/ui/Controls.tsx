import { GRID_SIZES, MAP_KINDS, type GridSize, type MapKind } from '../core/grid/maps'
import { PATH_ALGORITHMS } from '../core/grid/registry'
import { INPUT_PATTERNS, type InputPattern } from '../core/inputs'
import { SORT_ALGORITHMS } from '../core/registry'
import { MAX_SEED } from '../core/rng'
import { useLanguage } from '../hooks/useLanguage'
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

function AlgorithmPicker({ label, options, selected, min, max, onToggle }: PickerProps) {
  const { text } = useLanguage()
  return (
    <div className="racers" role="group" aria-label={text.controls.picker}>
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
  const { text } = useLanguage()
  return (
    <label>
      {text.controls.seed}
      <span className="seed">
        <input
          type="number"
          min={0}
          max={MAX_SEED}
          value={value}
          onChange={(e) => onChange(Math.min(MAX_SEED, Math.max(0, Math.floor(Number(e.target.value) || 0))))}
        />
        <button type="button" onClick={() => onChange(Math.floor(Math.random() * 100000))} title={title}>
          {text.controls.shuffle}
        </button>
      </span>
    </label>
  )
}

export function SortControls() {
  const { text } = useLanguage()
  const store = useAppStore()
  return (
    <>
      {store.mode === 'race' ? (
        <AlgorithmPicker
          label={text.controls.racers(store.racers.length, MAX_RACERS, MIN_RACERS)}
          options={SORT_ALGORITHMS}
          selected={store.racers}
          min={MIN_RACERS}
          max={MAX_RACERS}
          onToggle={store.toggleRacer}
        />
      ) : (
        <Select
          label={text.controls.algorithm}
          value={store.algorithm}
          options={SORT_ALGORITHMS.map((a) => ({ id: a.id, label: a.name }))}
          onChange={store.setAlgorithm}
        />
      )}
      <Select<InputPattern>
        label={text.controls.data}
        value={store.pattern}
        options={INPUT_PATTERNS.map(({ id }) => ({ id, label: text.patterns[id] }))}
        onChange={store.setPattern}
      />
      <label>
        {text.controls.size}: {store.size}
        <input
          type="range"
          min={MIN_SIZE}
          max={MAX_SIZE}
          value={store.size}
          onChange={(e) => store.setSize(Number(e.target.value))}
        />
      </label>
      <SeedInput value={store.seed} title={text.controls.newData} onChange={store.setSeed} />
    </>
  )
}

export function GridControls() {
  const { text } = useLanguage()
  const { grid, toggleGridAlgorithm, setGridMap } = useAppStore()
  return (
    <>
      <AlgorithmPicker
        label={text.controls.algorithms}
        options={PATH_ALGORITHMS}
        selected={grid.algorithms}
        min={1}
        max={PATH_ALGORITHMS.length}
        onToggle={toggleGridAlgorithm}
      />
      <Select<MapKind>
        label={text.controls.map}
        value={grid.map}
        options={MAP_KINDS.map(({ id }) => ({ id, label: text.maps[id] }))}
        onChange={(map) => setGridMap({ map })}
      />
      <Select<GridSize>
        label={text.controls.size}
        value={grid.size}
        options={GRID_SIZES.map(({ id, cols, rows }) => ({ id, label: `${text.gridSizes[id]} (${cols} × ${rows})` }))}
        onChange={(size) => setGridMap({ size })}
      />
      <SeedInput value={grid.seed} title={text.controls.newMap} onChange={(seed) => setGridMap({ seed })} />
    </>
  )
}
