const SORT_ITEMS = [
  ['--bar', 'jeszcze nieposortowany'],
  ['--bar-compare', 'właśnie porównywany'],
  ['--bar-write', 'zamiana lub zapis'],
  ['--bar-sorted', 'na swoim miejscu'],
]

const GRID_ITEMS = [
  ['--start', 'start'],
  ['--goal', 'cel'],
  ['--wall', 'ściana'],
  ['--mud', 'błoto (koszt 5)'],
  ['--frontier', 'czeka w kolejce'],
  ['--visited-to', 'odwiedzone'],
  ['--route', 'znaleziona droga'],
]

export function Legend({ kind = 'sort' }: { kind?: 'sort' | 'grid' }) {
  return (
    <ul className="legend" aria-label="Legenda kolorów">
      {(kind === 'sort' ? SORT_ITEMS : GRID_ITEMS).map(([color, label]) => (
        <li key={color}>
          <i style={{ background: `var(${color})` }} />
          {label}
        </li>
      ))}
    </ul>
  )
}
