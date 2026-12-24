import { astar, bfs, dijkstra, type PathAlgorithm } from './search'

export interface PathAlgorithmInfo {
  id: string
  name: string
  /** Jedno zdanie o tym, jak wybiera następne pole. */
  description: string
  run: PathAlgorithm
}

export const PATH_ALGORITHMS: PathAlgorithmInfo[] = [
  {
    id: 'astar',
    name: 'A*',
    description: 'Najpierw pola, przez które droga do celu zapowiada się najtaniej. Szacuje odległość, więc idzie w stronę celu.',
    run: astar,
  },
  {
    id: 'dijkstra',
    name: 'Dijkstra',
    description: 'Najpierw pola najtańsze do osiągnięcia od startu. Znajduje najtańszą drogę, ale szuka we wszystkich kierunkach.',
    run: dijkstra,
  },
  {
    id: 'bfs',
    name: 'BFS',
    description: 'Fala rozchodząca się pole po polu. Znajduje drogę z najmniejszą liczbą pól, ale nie widzi, że błoto kosztuje więcej.',
    run: bfs,
  },
]

export function getPathAlgorithm(id: string): PathAlgorithmInfo {
  const found = PATH_ALGORITHMS.find((a) => a.id === id)
  if (!found) throw new Error(`Nieznany algorytm: ${id}`)
  return found
}
