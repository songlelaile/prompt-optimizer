import type { PromptRequest } from '../types/prompt'
import type { LocalAppSettings } from '../types/settings'
import { categoryTemplates } from './categories'
import { compositionOptions } from './compositions'
import { lightingOptions } from './lighting'
import { platformRules } from './platforms'
import { riskRules } from './riskRules'
import { sizeOptions } from './sizes'
import { styleTemplates } from './styles'
import { useCaseRules } from './useCases'

export const defaultOptionIds = {
  platform: 'taobao',
  useCase: 'product-main-image',
  size: 'main-square',
  category: 'shoes-socks',
  style: 'high-conversion-white',
  composition: 'center-hero',
  lighting: 'high-key-white',
}

export const defaultSettings: LocalAppSettings = {
  defaultPlatform: defaultOptionIds.platform,
  defaultUseCase: defaultOptionIds.useCase,
  defaultSize: defaultOptionIds.size,
  defaultCategory: defaultOptionIds.category,
  storageMode: 'json',
  aiProvider: 'none',
  promptModel: '',
  imageModel: '',
  customEndpoint: '',
  imageAnalysisEnabled: false,
  promptPolishEnabled: false,
}

export const requiredRiskRuleIds = riskRules
  .filter((riskRule) => riskRule.required)
  .map((riskRule) => riskRule.id)

export function createDefaultPromptRequest(): PromptRequest {
  const selectedSize = sizeOptions.find((size) => size.id === defaultOptionIds.size)

  return {
    productName: '',
    category: defaultOptionIds.category,
    platform: defaultOptionIds.platform,
    useCase: defaultOptionIds.useCase,
    size: defaultOptionIds.size,
    ratio: selectedSize?.ratio ?? '1:1',
    style: defaultOptionIds.style,
    composition: defaultOptionIds.composition,
    lighting: defaultOptionIds.lighting,
    sellingPoints: [],
    audience: '',
    userDescription: '',
    riskRules: requiredRiskRuleIds,
    manualOverrides: {},
  }
}

export const ruleCatalogSummary = {
  sizes: sizeOptions.length,
  platforms: platformRules.length,
  useCases: useCaseRules.length,
  categories: categoryTemplates.length,
  styles: styleTemplates.length,
  compositions: compositionOptions.length,
  lighting: lightingOptions.length,
  risks: riskRules.length,
  requiredRisks: requiredRiskRuleIds.length,
}
