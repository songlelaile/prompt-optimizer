import { ScanSearch, Sparkles } from 'lucide-react'
import type { PromptRecommendation } from '../../../services'
import type { ImageAnalysis } from '../../../types'

type ImageAnalysisCardProps = {
  analysis: ImageAnalysis | null
  canAnalyzeWithModel: boolean
  isModelAnalyzing: boolean
  onModelAnalyze: () => void
  recommendation: PromptRecommendation
}

export function ImageAnalysisCard({
  analysis,
  canAnalyzeWithModel,
  isModelAnalyzing,
  onModelAnalyze,
  recommendation,
}: ImageAnalysisCardProps) {
  const analysisRows = [
    ['主体', analysis?.subject ?? recommendation.request.productName],
    ['类别', analysis?.categoryGuess ?? recommendation.category.name],
    ['风格', analysis?.styleGuess ?? recommendation.style.name],
    ['构图', analysis?.compositionGuess ?? recommendation.composition.label],
    ['光线', analysis?.lightingGuess ?? recommendation.lighting.label],
    ['尺寸', analysis?.recommendedSize ?? recommendation.size.sizeParam],
    ['来源', analysis ? `${analysis.source} / ${Math.round(analysis.confidence * 100)}%` : '未上传 / 推荐值'],
  ]

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">图片分析卡</p>
          <h2>结构化反推</h2>
        </div>
        <div className="panel-heading-actions">
          <button
            className="inline-action"
            disabled={!canAnalyzeWithModel || isModelAnalyzing}
            onClick={onModelAnalyze}
            type="button"
          >
            <Sparkles aria-hidden="true" size={14} />
            <span>{isModelAnalyzing ? '反推中' : '模型反推'}</span>
          </button>
          <ScanSearch aria-hidden="true" size={20} />
        </div>
      </div>
      <dl className="analysis-list">
        {analysisRows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
