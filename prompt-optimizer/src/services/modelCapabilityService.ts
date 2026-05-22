import { modelProviderOptions } from '../data/modelProviders'
import type { LocalAppSettings } from '../types/settings'

export type ModelFeature = 'image-analysis' | 'prompt-polish'

export function getModelProviderLabel(settings: LocalAppSettings) {
  return (
    modelProviderOptions.find((provider) => provider.id === settings.aiProvider)?.label ??
    '未知模型'
  )
}

export function isModelProviderConfigured(settings: LocalAppSettings) {
  if (settings.aiProvider === 'none') {
    return false
  }

  if (settings.aiProvider === 'custom') {
    return Boolean(settings.customEndpoint.trim())
  }

  return true
}

export function isModelFeatureEnabled(
  settings: LocalAppSettings,
  feature: ModelFeature,
) {
  if (!isModelProviderConfigured(settings)) {
    return false
  }

  if (feature === 'image-analysis') {
    return settings.imageAnalysisEnabled
  }

  return settings.promptPolishEnabled
}

export function getModelStatusText(settings: LocalAppSettings) {
  if (settings.aiProvider === 'none') {
    return '规则拼装模式'
  }

  const providerLabel = getModelProviderLabel(settings)
  const featureLabels = [
    settings.imageAnalysisEnabled ? '图片反推' : '',
    settings.promptPolishEnabled ? 'Prompt 润色' : '',
  ].filter(Boolean)

  if (!isModelProviderConfigured(settings)) {
    return `${providerLabel} 待补端点`
  }

  return `${providerLabel} / ${featureLabels.join(' + ') || '待开启能力'}`
}
