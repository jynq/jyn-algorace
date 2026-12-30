import { useLanguage } from '../hooks/useLanguage'

const SORT_ITEMS = [
  ['--bar', 'unsorted'],
  ['--bar-compare', 'compared'],
  ['--bar-write', 'written'],
  ['--bar-sorted', 'sorted'],
] as const

const GRID_ITEMS = [
  ['--start', 'start'],
  ['--goal', 'goal'],
  ['--wall', 'wall'],
  ['--mud', 'mud'],
  ['--frontier', 'frontier'],
  ['--visited-to', 'visited'],
  ['--route', 'route'],
] as const

export function Legend({ kind = 'sort' }: { kind?: 'sort' | 'grid' }) {
  const { text } = useLanguage()
  return (
    <ul className="legend" aria-label={text.legend.label}>
      {(kind === 'sort' ? SORT_ITEMS : GRID_ITEMS).map(([color, name]) => (
        <li key={color}>
          <i style={{ background: `var(${color})` }} />
          {text.legend[name]}
        </li>
      ))}
    </ul>
  )
}
