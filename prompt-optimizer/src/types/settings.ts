export type StorageMode = 'json' | 'sqlite'

export type AiProvider = 'none' | 'openai' | 'gemini' | 'doubao' | 'custom'

export type LocalAppSettings = {
  defaultPlatform: string
  defaultUseCase: string
  defaultSize: string
  defaultCategory: string
  storageMode: StorageMode
  aiProvider: AiProvider
  promptModel: string
  imageModel: string
  customEndpoint: string
  imageAnalysisEnabled: boolean
  promptPolishEnabled: boolean
}
