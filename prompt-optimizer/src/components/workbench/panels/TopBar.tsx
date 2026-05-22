import { Settings } from 'lucide-react'

type TopBarProps = {
  runtimeLabel: string
  feedback: {
    type: 'info' | 'success' | 'error'
    message: string
  }
}

export function TopBar({ runtimeLabel, feedback }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand-block">
        <p className="eyebrow">阶段 10：视觉模型 Adapter 接入</p>
        <h1>电商视觉提示词优化器</h1>
      </div>
      <div className="topbar-actions">
        <span className={`feedback-pill ${feedback.type}`}>{feedback.message}</span>
        <span className="status-pill">规则引擎可用</span>
        <span className="status-pill secondary">{runtimeLabel}</span>
        <button className="icon-button" type="button" aria-label="设置">
          <Settings aria-hidden="true" size={18} />
        </button>
      </div>
    </header>
  )
}
