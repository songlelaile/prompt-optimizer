import { History } from 'lucide-react'
import type { PromptResult } from '../../../types'

type HistoryPanelProps = {
  results: PromptResult[]
  fallbackResult: PromptResult
}

export function HistoryPanel({ results, fallbackResult }: HistoryPanelProps) {
  const visibleResults = results.length > 0 ? results : [fallbackResult]

  return (
    <section className="panel compact-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">历史区</p>
          <h2>最近生成</h2>
        </div>
        <History aria-hidden="true" size={20} />
      </div>
      <div className="mini-list">
        {visibleResults.slice(0, 3).map((result) => (
          <article className="mini-record" key={result.id}>
            <strong>{result.title}</strong>
            <span>{result.sizeParam} / {result.source === 'draft' ? '草稿' : '已生成'}</span>
          </article>
        ))}
      </div>
    </section>
  )
}
