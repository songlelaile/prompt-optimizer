import { categoryTemplates, compositionOptions, lightingOptions, sizeOptions, styleTemplates } from '../data'
import type { ImageAnalysis } from '../types/prompt'

function getFileName(file: File | string) {
  if (typeof file === 'string') {
    return file
  }

  return file.name
}

function guessFromName(fileName: string, keywords: Record<string, string[]>, fallback: string) {
  const lower = fileName.toLowerCase()
  const matched = Object.entries(keywords).find(([, values]) =>
    values.some((value) => lower.includes(value.toLowerCase())),
  )

  return matched?.[0] ?? fallback
}

export async function analyzeImage(file: File | string): Promise<ImageAnalysis> {
  const fileName = getFileName(file)
  const categoryId = guessFromName(
    fileName,
    {
      'shoes-socks': ['sock', '袜', 'shoes'],
      womenswear: ['dress', 'skirt', '女装', '裙'],
      'beauty-skincare': ['beauty', 'cream', '护肤', '美妆'],
      'jewelry-accessories': ['jewelry', 'ring', '饰品', '珠宝'],
      'food-beverage': ['food', 'drink', '食品', '饮料'],
    },
    'shoes-socks',
  )
  const category = categoryTemplates.find((item) => item.id === categoryId) ?? categoryTemplates[0]
  const style = styleTemplates.find((item) => item.id === category.defaultStyleIds[0]) ?? styleTemplates[0]
  const composition =
    compositionOptions.find((item) => item.id === category.defaultCompositionIds[0]) ??
    compositionOptions[0]
  const lighting =
    lightingOptions.find((item) => item.id === category.defaultLightingIds[0]) ??
    lightingOptions[0]
  const size = sizeOptions[0]

  return {
    subject: fileName.replace(/\.[a-z0-9]+$/i, '') || '待识别商品',
    categoryGuess: category.name,
    materials: category.focusPoints.slice(0, 2),
    colors: ['白色', '浅色'],
    styleGuess: style.name,
    compositionGuess: composition.label,
    lightingGuess: lighting.label,
    backgroundGuess: style.backgroundHint,
    recommendedUseCases: ['商品主图', '种草封面'],
    recommendedSize: size.sizeParam,
    confidence: 0.45,
    source: 'heuristic',
  }
}
