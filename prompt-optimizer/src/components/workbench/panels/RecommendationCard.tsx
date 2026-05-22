import { Sparkles } from 'lucide-react'
import type { PromptRecommendation } from '../../../services'

type RecommendationCardProps = {
  recommendation: PromptRecommendation
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const rows = [
    ['推荐尺寸', `${recommendation.size.label} ${recommendation.size.sizeParam}`],
    ['推荐风格', recommendation.style.name],
    ['推荐构图', recommendation.composition.label],
    ['推荐光线', recommendation.lighting.label],
    ['转化目标', recommendation.conversionGoal],
  ]

  return (
    <section className="panel recommendation-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">推荐组合卡</p>
          <h2>当前最佳组合</h2>
        </div>
        <Sparkles aria-hidden="true" size={20} />
      </div>
      <dl className="analysis-list">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
