import type {
  ImageModelAnalysisInput,
  ImageModelAnalysisResult,
  ModelAdapterStatus,
  PromptPolishInput,
  PromptPolishResult,
} from '../types/model'
import type { LocalAppSettings } from '../types/settings'

export async function getPersistedModelStatus(
  settings: LocalAppSettings,
): Promise<ModelAdapterStatus> {
  if (window.promptOptimizer) {
    return window.promptOptimizer.getModelStatus(settings)
  }

  return {
    available: false,
    provider: 'Web 预览模式',
    message: '真实模型 adapter 需要在 Electron 桌面端运行。',
  }
}

export async function polishPromptWithModel(
  input: PromptPolishInput,
): Promise<PromptPolishResult> {
  if (!window.promptOptimizer) {
    throw new Error('真实模型 adapter 需要在 Electron 桌面端运行。')
  }

  return window.promptOptimizer.polishPrompt(input)
}

export async function getPersistedImageModelStatus(
  settings: LocalAppSettings,
): Promise<ModelAdapterStatus> {
  if (window.promptOptimizer) {
    return window.promptOptimizer.getImageModelStatus(settings)
  }

  return {
    available: false,
    provider: 'Web 预览模式',
    message: '真实视觉模型 adapter 需要在 Electron 桌面端运行。',
  }
}

export async function analyzeImageWithModel(
  input: ImageModelAnalysisInput,
): Promise<ImageModelAnalysisResult> {
  if (!window.promptOptimizer) {
    throw new Error('真实视觉模型 adapter 需要在 Electron 桌面端运行。')
  }

  return window.promptOptimizer.analyzeImageWithModel(input)
}
