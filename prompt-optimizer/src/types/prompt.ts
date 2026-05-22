export type ImageAnalysisSource = 'mock' | 'heuristic' | 'model'

export type PromptResultSource = 'draft' | 'generated' | 'optimized'

export type ManualOverrideKey =
  | 'productName'
  | 'category'
  | 'platform'
  | 'useCase'
  | 'size'
  | 'style'
  | 'composition'
  | 'lighting'
  | 'sellingPoints'
  | 'audience'
  | 'riskRules'

export type ImageAnalysis = {
  subject: string
  categoryGuess: string
  materials: string[]
  colors: string[]
  styleGuess: string
  compositionGuess: string
  lightingGuess: string
  backgroundGuess: string
  recommendedUseCases: string[]
  recommendedSize: string
  confidence: number
  source: ImageAnalysisSource
}

export type PromptRequest = {
  productName: string
  category: string
  platform: string
  useCase: string
  size: string
  ratio: string
  style: string
  composition: string
  lighting: string
  sellingPoints: string[]
  audience: string
  userDescription: string
  imageAnalysis?: ImageAnalysis
  riskRules: string[]
  manualOverrides: Partial<Record<ManualOverrideKey, boolean>>
}

export type PromptResult = {
  id: string
  title: string
  chinesePrompt: string
  englishPrompt: string
  negativePrompt: string
  sizeParam: string
  selectedOptions: PromptRequest
  createdAt: string
  updatedAt?: string
  isFavorite: boolean
  source: PromptResultSource
}
