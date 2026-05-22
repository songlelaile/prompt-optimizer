export type SizeOption = {
  id: string
  label: string
  width: number
  height: number
  sizeParam: string
  ratio: string
  recommendedUseCases: string[]
  promptHint: string
}

export type PlatformRule = {
  id: string
  label: string
  visualFocus: string[]
  defaultSizeId: string
  defaultRiskRuleIds: string[]
  promptAddon: string
}

export type UseCaseRule = {
  id: string
  label: string
  defaultSizeId: string
  recommendedCompositionIds: string[]
  conversionGoal: string
  promptAddon: string
}

export type CategoryTemplate = {
  id: string
  name: string
  focusPoints: string[]
  defaultStyleIds: string[]
  defaultCompositionIds: string[]
  defaultLightingIds: string[]
  riskHints: string[]
}

export type StyleTemplate = {
  id: string
  name: string
  backgroundHint: string
  lightingHint: string
  colorMood: string
  ecommerceGoal: string
  negativeAddons: string[]
}

export type CompositionOption = {
  id: string
  label: string
  promptHint: string
  bestForUseCaseIds: string[]
}

export type LightingOption = {
  id: string
  label: string
  promptHint: string
  bestForStyleIds: string[]
}

export type RiskRule = {
  id: string
  label: string
  negativeTerm: string
  required: boolean
  promptHint: string
}
