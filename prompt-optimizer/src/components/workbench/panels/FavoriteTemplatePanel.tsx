import { Star } from 'lucide-react'
import type { PromptResult } from '../../../types'

type FavoriteTemplatePanelProps = {
  results: PromptResult[]
  fallbackResult: PromptResult
  onRestore: (result: PromptResult) => void
}

export function FavoriteTemplatePanel({
  results,
  fallbackResult,
  onRestore,
}: FavoriteTemplatePanelProps) {
  const visibleResults = results.length > 0 ? results : [fallbackResult]

  return (
    <section className="panel compact-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">收藏模板</p>
          <h2>常用组合</h2>
        </div>
        <Star aria-hidden="true" size={20} />
      </div>
      <div className="mini-list">
        {visibleResults.slice(0, 3).map((result) => (
          <button
            className="mini-record restore-record"
            disabled={!result.isFavorite}
            key={result.id}
            onClick={() => onRestore(result)}
            type="button"
          >
            <strong>{result.isFavorite ? result.title : '待收藏当前组合'}</strong>
            <span>{result.isFavorite ? `${result.sizeParam} / 点击恢复` : '点击收藏后写入本地 JSON'}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
