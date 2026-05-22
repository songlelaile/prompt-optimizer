import { Cpu } from 'lucide-react'
import { modelProviderOptions } from '../../../data'
import { getModelStatusText } from '../../../services'
import type { AiProvider, LocalAppSettings } from '../../../types'

type SettingsDialogProps = {
  runtimeLabel: string
  settings: LocalAppSettings
  onSaveSettings: (settings: LocalAppSettings) => void
}

export function SettingsDialog({
  runtimeLabel,
  settings,
  onSaveSettings,
}: SettingsDialogProps) {
  const selectedProvider =
    modelProviderOptions.find((provider) => provider.id === settings.aiProvider) ??
    modelProviderOptions[0]

  function updateSettings(patch: Partial<LocalAppSettings>) {
    onSaveSettings({
      ...settings,
      ...patch,
    })
  }

  return (
    <section className="panel compact-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">设置</p>
          <h2>模型状态</h2>
        </div>
        <Cpu aria-hidden="true" size={20} />
      </div>
      <article className="mini-record">
        <strong>{getModelStatusText(settings)}</strong>
        <span>{runtimeLabel} / {settings.storageMode}</span>
      </article>
      <div className="settings-grid">
        <label className="setting-field">
          <span>模型供应商</span>
          <select
            onChange={(event) =>
              updateSettings({ aiProvider: event.target.value as AiProvider })
            }
            value={settings.aiProvider}
          >
            {modelProviderOptions.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.label}
              </option>
            ))}
          </select>
        </label>
        <label className="setting-field">
          <span>文本模型</span>
          <input
            onChange={(event) => updateSettings({ promptModel: event.target.value })}
            placeholder={selectedProvider.promptModelPlaceholder}
            value={settings.promptModel}
          />
        </label>
        <label className="setting-field">
          <span>视觉模型</span>
          <input
            onChange={(event) => updateSettings({ imageModel: event.target.value })}
            placeholder={selectedProvider.imageModelPlaceholder}
            value={settings.imageModel}
          />
        </label>
        <label className="setting-field">
          <span>接口端点</span>
          <input
            onChange={(event) => updateSettings({ customEndpoint: event.target.value })}
            placeholder={selectedProvider.endpointPlaceholder}
            value={settings.customEndpoint}
          />
        </label>
        <label className="setting-toggle">
          <input
            checked={settings.imageAnalysisEnabled}
            onChange={(event) =>
              updateSettings({ imageAnalysisEnabled: event.target.checked })
            }
            type="checkbox"
          />
          <span>开启图片反推入口</span>
        </label>
        <label className="setting-toggle">
          <input
            checked={settings.promptPolishEnabled}
            onChange={(event) =>
              updateSettings({ promptPolishEnabled: event.target.checked })
            }
            type="checkbox"
          />
          <span>开启 Prompt 润色入口</span>
        </label>
      </div>
      <button
        className="secondary-action"
        onClick={() => onSaveSettings(settings)}
        type="button"
      >
        保存设置
      </button>
    </section>
  )
}
