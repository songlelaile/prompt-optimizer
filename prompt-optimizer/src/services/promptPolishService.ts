import type { PromptResult } from '../types/prompt'

export function polishPromptText(prompt: string) {
  return prompt
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
}

export function polishPromptResult(result: PromptResult): PromptResult {
  return {
    ...result,
    chinesePrompt: polishPromptText(result.chinesePrompt),
    englishPrompt: polishPromptText(result.englishPrompt),
    negativePrompt: polishPromptText(result.negativePrompt),
    updatedAt: new Date().toISOString(),
    source: 'optimized',
  }
}
