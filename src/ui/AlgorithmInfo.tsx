import { useLanguage } from '../hooks/useLanguage'
import type { SortAlgorithmInfo } from '../core/registry'

interface Props {
  info: SortAlgorithmInfo
  activeLine: number
}

export function AlgorithmInfo({ info, activeLine }: Props) {
  const { text } = useLanguage()
  const ex = text.sorting[info.id]
  return (
    <>
      <h2>{info.name}</h2>
      <p className="analogy">{ex.analogy}</p>

      <details open>
        <summary>{text.info.howItWorks}</summary>
        <ol className="steps">
          {ex.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>

      <details open>
        <summary>{text.info.pseudocode}</summary>
        <ol className="pseudocode">
          {info.pseudocode.map((line, i) => (
            <li key={i} className={i === activeLine ? 'active' : undefined}>
              <code>{line}</code>
            </li>
          ))}
        </ol>
      </details>

      <details open>
        <summary>{text.info.watchFor}</summary>
        <p>{ex.watchFor}</p>
      </details>

      <details>
        <summary>{text.info.whenToUse}</summary>
        <dl className="pros-cons">
          <dt>{text.info.goodFor}</dt>
          <dd>{ex.goodFor}</dd>
          <dt>{text.info.weakAt}</dt>
          <dd>{ex.weakAt}</dd>
        </dl>
      </details>

      <details>
        <summary>{text.info.complexity}</summary>
        <table className="complexity-table">
          <tbody>
            <tr>
              <th scope="row" title={text.info.bestHint}>
                {text.info.best}
              </th>
              <td>{info.bounds.best}</td>
            </tr>
            <tr>
              <th scope="row" title={text.info.averageHint}>
                {text.info.average}
              </th>
              <td>{info.bounds.average}</td>
            </tr>
            <tr>
              <th scope="row" title={text.info.worstHint}>
                {text.info.worst}
              </th>
              <td>{info.bounds.worst}</td>
            </tr>
            <tr>
              <th scope="row" title={text.info.memoryHint}>
                {text.info.memory}
              </th>
              <td>{info.bounds.memory}</td>
            </tr>
            <tr>
              <th scope="row" title={text.info.stableHint}>
                {text.info.stable}
              </th>
              <td>{info.stable ? text.info.yes : text.info.no}</td>
            </tr>
          </tbody>
        </table>
        <p className="hint">{text.info.explanation}</p>
      </details>
    </>
  )
}
