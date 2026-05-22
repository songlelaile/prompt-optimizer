import { FileText } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { PromptResult } from '../../../types'
import { PromptActionBar } from './PromptActionBar'

type PromptOutputTabsProps = {
  result: PromptResult
  adoptedResultId: string | null
  feedback: {
    type: 'info' | 'success' | 'error'
    message: string
  }
  onGenerate: () => void
  onAdopt: () => void
  onCopy: (promptText: string, label: string) => void
  onFavorite: () => void
  onPolish: () => void
}

const tabs = [
  { id: 'chinese', label: '中文 Prompt' },
  { id: 'english', label: 'English Prompt' },
  { id: 'negative', label: 'Negative Prompt' },
]

export function PromptOutputTabs({
  result,
  adoptedResultId,
  feedback,
  onGenerate,
  onAdopt,
  onCopy,
  onFavorite,
  onPolish,
}: PromptOutputTabsProps) {
  const [activeTab, setActiveTab] = useState('chinese')
  const activeTabLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? 'Prompt'
  const activePrompt = useMemo(() => {
    if (activeTab === 'english') {
      return result.englishPrompt
    }

    if (activeTab === 'negative') {
      return result.negativePrompt
    }

    return result.chinesePrompt
  }, [activeTab, result])

  return (
    <section className="panel output-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Prompt 输出区</p>
          <h2>{result.title}</h2>
        </div>
        <FileText aria-hidden="true" size={20} />
      </div>
      <div className="output-status">
        <span>{result.source === 'draft' ? '实时草稿' : '正式结果'}</span>
        <span>{adoptedResultId ? '已采用' : feedback.message}</span>
      </div>
      <div className="tab-list" role="tablist" aria-label="Prompt 输出类型">
        {tabs.map((tab) => (
          <button
            className={activeTab === tab.id ? 'tab active' : 'tab'}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            role="tab"
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <pre className="prompt-preview">{activePrompt}</pre>
      <PromptActionBar
        onGenerate={onGenerate}
        onAdopt={onAdopt}
        onCopy={() => onCopy(activePrompt, activeTabLabel)}
        onFavorite={onFavorite}
        onPolish={onPolish}
      />
    </section>
  )
}
