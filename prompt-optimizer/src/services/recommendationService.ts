import {
  categoryTemplates,
  compositionOptions,
  createDefaultPromptRequest,
  defaultOptionIds,
  lightingOptions,
  platformRules,
  requiredRiskRuleIds,
  riskRules,
  sizeOptions,
  styleTemplates,
  useCaseRules,
} from '../data'
import type { PromptRequest } from '../types/prompt'
import type {
  CategoryTemplate,
  CompositionOption,
  LightingOption,
  PlatformRule,
  RiskRule,
  SizeOption,
  StyleTemplate,
  UseCaseRule,
} from '../types/templates'

export type PromptRecommendation = {
  request: PromptRequest
  platform: PlatformRule
  useCase: UseCaseRule
  size: SizeOption
  category: CategoryTemplate
  style: StyleTemplate
  composition: CompositionOption
  lighting: LightingOption
  riskRules: RiskRule[]
  categoryFocus: string[]
  visualFocus: string[]
  background: string
  conversionGoal: string
}

function findById<T extends { id: string }>(
  collection: T[],
  id: string | undefined,
  fallbackId: string,
) {
  return (
    collection.find((item) => item.id === id) ??
    collection.find((item) => item.id === fallbackId) ??
    collection[0]
  )
}

function findByText<T extends { id: string; label?: string; name?: string }>(
  collection: T[],
  value: string | undefined,
) {
  if (!value) {
    return undefined
  }

  const normalized = value.toLowerCase()

  return collection.find((item) => {
    const label = item.label ?? item.name ?? item.id

    return (
      item.id.toLowerCase() === normalized ||
      label.toLowerCase() === normalized ||
      normalized.includes(label.toLowerCase()) ||
      label.toLowerCase().includes(normalized)
    )
  })
}

function uniqueStrings(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)))
}

function resolveSizeId(request: PromptRequest, platform: PlatformRule, useCase: UseCaseRule) {
  if (request.manualOverrides.size && request.size) {
    return request.size
  }

  const imageSize = findByText(sizeOptions, request.imageAnalysis?.recommendedSize)

  return imageSize?.id ?? useCase.defaultSizeId ?? platform.defaultSizeId
}

function resolveCategoryId(request: PromptRequest) {
  if (request.manualOverrides.category && request.category) {
    return request.category
  }

  const imageCategory = findByText(categoryTemplates, request.imageAnalysis?.categoryGuess)

  return imageCategory?.id ?? request.category ?? defaultOptionIds.category
}

function resolveStyleId(request: PromptRequest, category: CategoryTemplate) {
  if (request.manualOverrides.style && request.style) {
    return request.style
  }

  const imageStyle = findByText(styleTemplates, request.imageAnalysis?.styleGuess)

  return imageStyle?.id ?? category.defaultStyleIds[0] ?? request.style
}

function resolveCompositionId(request: PromptRequest, category: CategoryTemplate, useCase: UseCaseRule) {
  if (request.manualOverrides.composition && request.composition) {
    return request.composition
  }

  const imageComposition = findByText(
    compositionOptions,
    request.imageAnalysis?.compositionGuess,
  )

  return (
    imageComposition?.id ??
    useCase.recommendedCompositionIds[0] ??
    category.defaultCompositionIds[0] ??
    request.composition
  )
}

function resolveLightingId(request: PromptRequest, category: CategoryTemplate, style: StyleTemplate) {
  if (request.manualOverrides.lighting && request.lighting) {
    return request.lighting
  }

  const imageLighting = findByText(lightingOptions, request.imageAnalysis?.lightingGuess)
  const styleLighting = lightingOptions.find((lighting) =>
    lighting.bestForStyleIds.includes(style.id),
  )

  return (
    imageLighting?.id ??
    styleLighting?.id ??
    category.defaultLightingIds[0] ??
    request.lighting
  )
}

function resolveRiskRuleIds(request: PromptRequest, platform: PlatformRule) {
  return uniqueStrings([
    ...requiredRiskRuleIds,
    ...platform.defaultRiskRuleIds,
    ...request.riskRules,
  ])
}

export function normalizePromptRequest(input: Partial<PromptRequest>): PromptRequest {
  const defaults = createDefaultPromptRequest()
  const inferredManualOverrides =
    input.manualOverrides === undefined
      ? {
          productName: Boolean(input.productName),
          category: Boolean(input.category),
          platform: Boolean(input.platform),
          useCase: Boolean(input.useCase),
          size: Boolean(input.size),
          style: Boolean(input.style),
          composition: Boolean(input.composition),
          lighting: Boolean(input.lighting),
          sellingPoints: Boolean(input.sellingPoints?.length),
          audience: Boolean(input.audience),
          riskRules: Boolean(input.riskRules),
        }
      : {}
  const merged: PromptRequest = {
    ...defaults,
    ...input,
    sellingPoints: input.sellingPoints ?? defaults.sellingPoints,
    riskRules: input.riskRules ?? defaults.riskRules,
    manualOverrides: {
      ...defaults.manualOverrides,
      ...inferredManualOverrides,
      ...input.manualOverrides,
    },
  }

  const platform = findById(platformRules, merged.platform, defaultOptionIds.platform)
  const useCase = findById(useCaseRules, merged.useCase, defaultOptionIds.useCase)
  const categoryId = resolveCategoryId(merged)
  const category = findById(categoryTemplates, categoryId, defaultOptionIds.category)
  const styleId = resolveStyleId(merged, category)
  const style = findById(styleTemplates, styleId, defaultOptionIds.style)
  const compositionId = resolveCompositionId(merged, category, useCase)
  const composition = findById(
    compositionOptions,
    compositionId,
    defaultOptionIds.composition,
  )
  const lightingId = resolveLightingId(merged, category, style)
  const lighting = findById(lightingOptions, lightingId, defaultOptionIds.lighting)
  const sizeId = resolveSizeId(merged, platform, useCase)
  const size = findById(sizeOptions, sizeId, defaultOptionIds.size)

  return {
    ...merged,
    platform: platform.id,
    useCase: useCase.id,
    category: category.id,
    style: style.id,
    composition: composition.id,
    lighting: lighting.id,
    size: size.id,
    ratio: size.ratio,
    riskRules: resolveRiskRuleIds(merged, platform),
  }
}

export function buildPromptRecommendation(
  input: Partial<PromptRequest>,
): PromptRecommendation {
  const request = normalizePromptRequest(input)
  const platform = findById(platformRules, request.platform, defaultOptionIds.platform)
  const useCase = findById(useCaseRules, request.useCase, defaultOptionIds.useCase)
  const size = findById(sizeOptions, request.size, defaultOptionIds.size)
  const category = findById(categoryTemplates, request.category, defaultOptionIds.category)
  const style = findById(styleTemplates, request.style, defaultOptionIds.style)
  const composition = findById(
    compositionOptions,
    request.composition,
    defaultOptionIds.composition,
  )
  const lighting = findById(lightingOptions, request.lighting, defaultOptionIds.lighting)
  const resolvedRiskRules = request.riskRules.map((riskRuleId) =>
    findById(riskRules, riskRuleId, 'no-text'),
  )

  return {
    request,
    platform,
    useCase,
    size,
    category,
    style,
    composition,
    lighting,
    riskRules: resolvedRiskRules,
    categoryFocus: category.focusPoints,
    visualFocus: uniqueStrings([...platform.visualFocus, ...category.focusPoints]),
    background:
      request.imageAnalysis?.backgroundGuess || style.backgroundHint || '干净商业背景',
    conversionGoal: useCase.conversionGoal || style.ecommerceGoal,
  }
}
