import { astar, bfs, dijkstra, type PathAlgorithm } from './search'

export interface PathAlgorithmInfo {
  id: string
  name: string
  run: PathAlgorithm
}

export const PATH_ALGORITHMS: PathAlgorithmInfo[] = [
  {
    id: 'astar',
    name: 'A*',
    run: astar,
  },
  {
    id: 'dijkstra',
    name: 'Dijkstra',
    run: dijkstra,
  },
  {
    id: 'bfs',
    name: 'BFS',
    run: bfs,
  },
]

export function getPathAlgorithm(id: string): PathAlgorithmInfo {
  const found = PATH_ALGORITHMS.find((a) => a.id === id)
  if (!found) throw new Error(`Unknown algorithm: ${id}`)
  return found
}
