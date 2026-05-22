import type { PromptResult } from './prompt'
import type { ImageAnalysis } from './prompt'
import type { LocalAppSettings } from './settings'

export type PromptPolishInput = {
  result: PromptResult
  settings: LocalAppSettings
}

export type PromptPolishResult = {
  result: PromptResult
  provider: string
  model: string
}

export type ImageModelAnalysisInput = {
  fileName: string
  imageDataUrl: string
  settings: LocalAppSettings
  productName?: string
  userDescription?: string
}

export type ImageModelAnalysisResult = {
  analysis: ImageAnalysis
  provider: string
  model: string
}

export type ModelAdapterStatus = {
  available: boolean
  provider: string
  message: string
}
