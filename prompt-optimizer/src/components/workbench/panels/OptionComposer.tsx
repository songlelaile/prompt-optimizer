import { SlidersHorizontal } from 'lucide-react'
import type {
  CategoryTemplate,
  CompositionOption,
  LightingOption,
  ManualOverrideKey,
  PlatformRule,
  PromptRequest,
  RiskRule,
  SizeOption,
  StyleTemplate,
  UseCaseRule,
} from '../../../types'

type OptionComposerProps = {
  request: PromptRequest
  sizes: SizeOption[]
  platforms: PlatformRule[]
  useCases: UseCaseRule[]
  categories: CategoryTemplate[]
  styles: StyleTemplate[]
  compositions: CompositionOption[]
  lighting: LightingOption[]
  risks: RiskRule[]
  onOptionSelect: (key: ManualOverrideKey, value: string) => void
  onRiskToggle: (riskRuleId: string) => void
  onResetRecommendation: () => void
}

function OptionGroup({
  title,
  options,
  selectedId,
  selectedIds,
  limit,
  onSelect,
  multi = false,
}: {
  title: string
  options: Array<{ id: string; label?: string; name?: string }>
  selectedId?: string
  selectedIds?: string[]
  limit?: number
  onSelect: (value: string) => void
  multi?: boolean
}) {
  return (
    <div className="option-group">
      <h3>{title}</h3>
      <div className="chip-row">
        {options.slice(0, limit ?? options.length).map((option) => {
          const label = option.label ?? option.name ?? option.id
          const selected = multi
            ? Boolean(selectedIds?.includes(option.id))
            : option.id === selectedId

          return (
            <button
              className={selected ? 'chip selected' : 'chip'}
              onClick={() => onSelect(option.id)}
              type="button"
              aria-pressed={selected}
              key={option.id}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function OptionComposer({
  request,
  sizes,
  platforms,
  useCases,
  categories,
  styles,
  compositions,
  lighting,
  risks,
  onOptionSelect,
  onRiskToggle,
  onResetRecommendation,
}: OptionComposerProps) {
  return (
    <section className="panel option-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">选项区</p>
          <h2>点按式组合</h2>
        </div>
        <SlidersHorizontal aria-hidden="true" size={20} />
      </div>
      <button className="secondary-action" onClick={onResetRecommendation} type="button">
        恢复推荐组合
      </button>
      <OptionGroup
        title="尺寸"
        options={sizes}
        selectedId={request.size}
        onSelect={(value) => onOptionSelect('size', value)}
      />
      <OptionGroup
        title="平台"
        options={platforms}
        selectedId={request.platform}
        onSelect={(value) => onOptionSelect('platform', value)}
      />
      <OptionGroup
        title="用途"
        options={useCases}
        selectedId={request.useCase}
        limit={6}
        onSelect={(value) => onOptionSelect('useCase', value)}
      />
      <OptionGroup
        title="类别"
        options={categories}
        selectedId={request.category}
        limit={6}
        onSelect={(value) => onOptionSelect('category', value)}
      />
      <OptionGroup
        title="风格"
        options={styles}
        selectedId={request.style}
        limit={6}
        onSelect={(value) => onOptionSelect('style', value)}
      />
      <OptionGroup
        title="构图"
        options={compositions}
        selectedId={request.composition}
        limit={6}
        onSelect={(value) => onOptionSelect('composition', value)}
      />
      <OptionGroup
        title="光线"
        options={lighting}
        selectedId={request.lighting}
        onSelect={(value) => onOptionSelect('lighting', value)}
      />
      <OptionGroup
        title="风险限制"
        options={risks}
        selectedIds={request.riskRules}
        limit={8}
        multi
        onSelect={onRiskToggle}
      />
    </section>
  )
}
