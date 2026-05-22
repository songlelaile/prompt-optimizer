import type { PromptRequest, PromptResult } from '../types/prompt'
import { buildPromptRecommendation } from './recommendationService'

function createResultId() {
  return globalThis.crypto?.randomUUID?.() ?? `prompt-${Date.now()}`
}

function compact(values: string[]) {
  return values.filter(Boolean).join('，')
}

function resolveProductName(request: PromptRequest) {
  return (
    request.productName.trim() ||
    request.imageAnalysis?.subject.trim() ||
    request.userDescription.trim() ||
    '待补充商品'
  )
}

function buildRiskSentence(riskHints: string[]) {
  return `不要生成${compact(riskHints)}。`
}

export function assembleChinesePrompt(input: Partial<PromptRequest>) {
  const recommendation = buildPromptRecommendation(input)
  const { request, platform, useCase, size, style, composition, lighting } =
    recommendation
  const productName = resolveProductName(request)
  const sellingPoints =
    request.sellingPoints.length > 0
      ? request.sellingPoints.join('、')
      : recommendation.categoryFocus.join('、')
  const riskHints = recommendation.riskRules.map((riskRule) => riskRule.label)

  return [
    `角色定位：专业电商商品摄影与视觉 Prompt 设计。`,
    `商品锁定：以${productName}作为画面核心主体，保持真实结构、真实颜色、真实材质和真实比例，突出${sellingPoints}。`,
    `平台用途：适合${platform.label}${useCase.label}，${platform.promptAddon}${useCase.promptAddon}`,
    `尺寸比例：画布尺寸为${size.sizeParam}，比例为${size.ratio}，${size.promptHint}`,
    `类别表现重点：重点表现${recommendation.categoryFocus.join('、')}，避免改变商品原有结构和售卖范围。`,
    `风格氛围：整体风格为${style.name}，背景为${recommendation.background}，色彩情绪为${style.colorMood}。`,
    `构图镜头：${composition.promptHint}`,
    `光线材质：${lighting.promptHint} 需要突出真实材质、清晰边缘和商业质感。`,
    `转化目标：${recommendation.conversionGoal}。`,
    `风险限制：${buildRiskSentence(riskHints)}`,
    `输出格式：生成干净、清晰、高质量的电商商品图画面，不添加文字、水印、二维码、价格、促销标签、无关品牌 Logo 或侵权 IP。`,
  ].join('\n')
}

export function assembleEnglishPrompt(input: Partial<PromptRequest>) {
  const recommendation = buildPromptRecommendation(input)
  const { request, platform, useCase, size, category, style, composition, lighting } =
    recommendation
  const productName = resolveProductName(request)
  const sellingPoints =
    request.sellingPoints.length > 0
      ? request.sellingPoints.join(', ')
      : recommendation.categoryFocus.join(', ')

  return [
    `Role: Professional ecommerce product photography and visual prompt design.`,
    `Product: Use ${productName} as the main subject. Keep the real structure, color, material, and proportions accurate. Emphasize ${sellingPoints}.`,
    `Platform and use case: Designed for ${platform.label} ${useCase.label}. ${platform.promptAddon} ${useCase.promptAddon}`,
    `Canvas: ${size.sizeParam}, aspect ratio ${size.ratio}. ${size.promptHint}`,
    `Category focus: Highlight ${category.focusPoints.join(', ')} without changing the product structure or sales scope.`,
    `Style and mood: Overall aesthetic is ${style.name}. Background: ${recommendation.background}. Color mood: ${style.colorMood}.`,
    `Composition and camera: ${composition.promptHint}`,
    `Lighting and material: ${lighting.promptHint} Keep the material realistic, edges sharp, and commercial quality high.`,
    `Conversion goal: ${recommendation.conversionGoal}.`,
    `Restrictions: No ${recommendation.riskRules.map((riskRule) => riskRule.negativeTerm).join(', ')}.`,
    `Output: Clean, sharp, commercial-quality ecommerce product image without text, watermark, QR code, price tag, promotional badge, unrelated brand logo, or IP infringement.`,
  ].join('\n')
}

export function assembleNegativePrompt(input: Partial<PromptRequest>) {
  const recommendation = buildPromptRecommendation(input)
  const baseTerms = recommendation.riskRules.map((riskRule) => riskRule.negativeTerm)
  const qualityTerms = [
    '低清晰度',
    '过曝',
    '欠曝',
    '材质错误',
    '颜色错误',
    '边缘破损',
    '包装文字乱码',
    '主体被裁切',
    '比例错误',
  ]

  return Array.from(new Set([...baseTerms, ...qualityTerms])).join('，')
}

export function assemblePromptResult(input: Partial<PromptRequest>): PromptResult {
  const recommendation = buildPromptRecommendation(input)
  const productName = resolveProductName(recommendation.request)

  return {
    id: createResultId(),
    title: `${productName} - ${recommendation.platform.label}${recommendation.useCase.label}`,
    chinesePrompt: assembleChinesePrompt(recommendation.request),
    englishPrompt: assembleEnglishPrompt(recommendation.request),
    negativePrompt: assembleNegativePrompt(recommendation.request),
    sizeParam: recommendation.size.sizeParam,
    selectedOptions: recommendation.request,
    createdAt: new Date().toISOString(),
    isFavorite: false,
    source: 'generated',
  }
}
