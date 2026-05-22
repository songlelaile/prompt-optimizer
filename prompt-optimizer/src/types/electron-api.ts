import type { PromptResult } from './prompt'
import type { LocalAppSettings } from './settings'
import type {
  ImageModelAnalysisInput,
  ImageModelAnalysisResult,
  ModelAdapterStatus,
  PromptPolishInput,
  PromptPolishResult,
} from './model'

type RuntimeInfo = {
  platform: string
  chromeVersion: string
  electronVersion: string
  nodeVersion: string
}

export type SelectedImage = {
  path: string
  name: string
  size: number
}

type PromptOptimizerApi = {
  getRuntimeInfo: () => Promise<RuntimeInfo>
  selectImage: () => Promise<SelectedImage | null>
  saveHistory: (result: PromptResult) => Promise<PromptResult[]>
  listHistory: () => Promise<PromptResult[]>
  deleteHistory: (id: string) => Promise<PromptResult[]>
  saveFavorite: (result: PromptResult) => Promise<PromptResult[]>
  toggleFavorite: (id: string) => Promise<PromptResult[]>
  listFavorites: () => Promise<PromptResult[]>
  readSettings: () => Promise<LocalAppSettings>
  saveSettings: (settings: LocalAppSettings) => Promise<LocalAppSettings>
  getModelStatus: (settings: LocalAppSettings) => Promise<ModelAdapterStatus>
  polishPrompt: (input: PromptPolishInput) => Promise<PromptPolishResult>
  getImageModelStatus: (settings: LocalAppSettings) => Promise<ModelAdapterStatus>
  analyzeImageWithModel: (
    input: ImageModelAnalysisInput,
  ) => Promise<ImageModelAnalysisResult>
}

declare global {
  interface Window {
    promptOptimizer?: PromptOptimizerApi
  }
}

export {}
