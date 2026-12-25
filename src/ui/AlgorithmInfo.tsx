import type { SortAlgorithmInfo } from '../core/registry'

interface Props {
  info: SortAlgorithmInfo
  activeLine: number
}

/** Panel explaining the algorithm: analogy, steps, pseudocode and when to use it. */
export function AlgorithmInfo({ info, activeLine }: Props) {
  const { explanation: ex } = info
  return (
    <>
      <h2>{info.name}</h2>
      <p className="analogy">{ex.analogy}</p>

      <details open>
        <summary>Jak to działa</summary>
        <ol className="steps">
          {ex.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>

      <details open>
        <summary>Pseudokod na żywo</summary>
        <ol className="pseudocode">
          {info.pseudocode.map((line, i) => (
            <li key={i} className={i === activeLine ? 'active' : undefined}>
              <code>{line}</code>
            </li>
          ))}
        </ol>
      </details>

      <details open>
        <summary>Na co patrzeć</summary>
        <p>{ex.watchFor}</p>
      </details>

      <details>
        <summary>Kiedy używać</summary>
        <dl className="pros-cons">
          <dt>Dobry do</dt>
          <dd>{ex.goodFor}</dd>
          <dt>Słaby przy</dt>
          <dd>{ex.weakAt}</dd>
        </dl>
      </details>

      <details>
        <summary>Złożoność</summary>
        <table className="complexity-table">
          <tbody>
            <tr>
              <th scope="row" title="Najkorzystniejsze dane, np. już posortowane">
                Najlepszy przypadek
              </th>
              <td>{ex.complexity.best}</td>
            </tr>
            <tr>
              <th scope="row" title="Typowe, losowe dane">
                Średni przypadek
              </th>
              <td>{ex.complexity.average}</td>
            </tr>
            <tr>
              <th scope="row" title="Najbardziej złośliwe dane">
                Najgorszy przypadek
              </th>
              <td>{ex.complexity.worst}</td>
            </tr>
            <tr>
              <th scope="row" title="Ile dodatkowej pamięci potrzeba poza samą tablicą">
                Dodatkowa pamięć
              </th>
              <td>{ex.complexity.memory}</td>
            </tr>
            <tr>
              <th scope="row" title="Czy równe elementy zachowują swoją pierwotną kolejność">
                Stabilny
              </th>
              <td>{ex.stable ? 'tak' : 'nie'}</td>
            </tr>
          </tbody>
        </table>
        <p className="hint">
          O(n²) oznacza, że dwa razy więcej danych to około cztery razy więcej pracy. O(n log n) rośnie niewiele
          szybciej niż liniowo.
        </p>
      </details>
    </>
  )
}
