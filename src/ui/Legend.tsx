const ITEMS = [
  ['--bar', 'jeszcze nieposortowany'],
  ['--bar-compare', 'właśnie porównywany'],
  ['--bar-write', 'zamiana lub zapis'],
  ['--bar-sorted', 'na swoim miejscu'],
]

export function Legend() {
  return (
    <ul className="legend" aria-label="Legenda kolorów">
      {ITEMS.map(([color, label]) => (
        <li key={color}>
          <i style={{ background: `var(${color})` }} />
          {label}
        </li>
      ))}
    </ul>
  )
}
