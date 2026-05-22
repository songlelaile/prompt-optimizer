import { Bookmark, CheckCircle2, Copy, Sparkles, WandSparkles } from 'lucide-react'

type PromptActionBarProps = {
  onGenerate: () => void
  onAdopt: () => void
  onCopy: () => void
  onFavorite: () => void
  onPolish: () => void
}

export function PromptActionBar({
  onGenerate,
  onAdopt,
  onCopy,
  onFavorite,
  onPolish,
}: PromptActionBarProps) {
  const actions = [
    { label: '生成', icon: WandSparkles, onClick: onGenerate },
    { label: '润色', icon: Sparkles, onClick: onPolish },
    { label: '采用', icon: CheckCircle2, onClick: onAdopt },
    { label: '复制', icon: Copy, onClick: onCopy },
    { label: '收藏', icon: Bookmark, onClick: onFavorite },
  ]

  return (
    <div className="prompt-actions">
      {actions.map((action) => {
        const Icon = action.icon

        return (
          <button onClick={action.onClick} type="button" key={action.label}>
            <Icon aria-hidden="true" size={16} />
            <span>{action.label}</span>
          </button>
        )
      })}
    </div>
  )
}
