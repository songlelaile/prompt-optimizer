import type { PromptPolishInput, PromptPolishResult } from '../../src/types/model'
import type { PromptResult } from '../../src/types/prompt'
import type { AiProvider, LocalAppSettings } from '../../src/types/settings'

type ProviderConfig = {
  apiKey: string
  endpoint: string
  model: string
  providerLabel: string
}

type ParsedPromptResponse = {
  chinesePrompt?: string
  englishPrompt?: string
  negativePrompt?: string
}

const providerLabels: Record<AiProvider, string> = {
  none: '不接入模型',
  openai: 'OpenAI',
  gemini: 'Gemini',
  doubao: '豆包',
  custom: '自定义兼容接口',
}

function getEnvironmentValue(keys: string[]) {
  return keys.map((key) => process.env[key]).find(Boolean)
}

function normalizeResponsesEndpoint(endpoint: string) {
  const trimmedEndpoint = endpoint.trim().replace(/\/$/, '')

  if (trimmedEndpoint.endsWith('/responses')) {
    return trimmedEndpoint
  }

  return `${trimmedEndpoint}/responses`
}

function resolveProviderConfig(settings: LocalAppSettings): ProviderConfig {
  const model = settings.promptModel.trim()

  if (!model) {
    throw new Error('请先在设置区填写文本模型名称。')
  }

  if (settings.aiProvider === 'openai') {
    const apiKey = getEnvironmentValue([
      'PROMPT_OPTIMIZER_OPENAI_API_KEY',
      'OPENAI_API_KEY',
    ])

    if (!apiKey) {
      throw new Error('未读取到 OpenAI API Key，请在本机环境变量中配置。')
    }

    return {
      apiKey,
      endpoint: 'https://api.openai.com/v1/responses',
      model,
      providerLabel: providerLabels.openai,
    }
  }

  if (settings.aiProvider === 'custom') {
    const apiKey = getEnvironmentValue([
      'PROMPT_OPTIMIZER_CUSTOM_API_KEY',
      'OPENAI_API_KEY',
    ])

    if (!settings.customEndpoint.trim()) {
      throw new Error('自定义接口需要先填写接口端点。')
    }

    if (!apiKey) {
      throw new Error('未读取到自定义接口 API Key，请在本机环境变量中配置。')
    }

    return {
      apiKey,
      endpoint: normalizeResponsesEndpoint(settings.customEndpoint),
      model,
      providerLabel: providerLabels.custom,
    }
  }

  if (settings.aiProvider === 'none') {
    throw new Error('当前是规则拼装模式，请先选择模型供应商。')
  }

  throw new Error(`${providerLabels[settings.aiProvider]} adapter 尚未接入。`)
}

function stripJsonFence(value: string) {
  return value
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

function extractTextFromResponse(response: unknown) {
  if (
    response &&
    typeof response === 'object' &&
    'output_text' in response &&
    typeof response.output_text === 'string'
  ) {
    return response.output_text
  }

  if (!response || typeof response !== 'object' || !('output' in response)) {
    return ''
  }

  const output = response.output

  if (!Array.isArray(output)) {
    return ''
  }

  return output
    .flatMap((item) => {
      if (!item || typeof item !== 'object' || !('content' in item)) {
        return []
      }

      const content = item.content

      if (!Array.isArray(content)) {
        return []
      }

      return content
        .map((part) => {
          if (!part || typeof part !== 'object' || !('text' in part)) {
            return ''
          }

          return typeof part.text === 'string' ? part.text : ''
        })
        .filter(Boolean)
    })
    .join('\n')
}

function parsePromptResponse(value: string): ParsedPromptResponse {
  try {
    return JSON.parse(stripJsonFence(value)) as ParsedPromptResponse
  } catch {
    throw new Error('模型返回格式无法解析，请重试或调整模型。')
  }
}

function buildPromptPolishInput(result: PromptResult) {
  return [
    '请作为资深电商视觉 Prompt 优化师，优化以下三类 Prompt。',
    '要求：',
    '1. 只增强专业表达、画面清晰度、平台适配和风险限制。',
    '2. 不改变商品主体、售卖范围、尺寸比例、平台用途。',
    '3. 不新增品牌 Logo、价格、促销标签、二维码、水印或侵权 IP。',
    '4. 必须返回 JSON，不要解释。',
    'JSON 字段：chinesePrompt, englishPrompt, negativePrompt。',
    '',
    `标题：${result.title}`,
    `尺寸：${result.sizeParam}`,
    '',
    `中文 Prompt：\n${result.chinesePrompt}`,
    '',
    `English Prompt：\n${result.englishPrompt}`,
    '',
    `Negative Prompt：\n${result.negativePrompt}`,
  ].join('\n')
}

function createOptimizedResult(
  result: PromptResult,
  parsed: ParsedPromptResponse,
): PromptResult {
  return {
    ...result,
    id: result.id === 'draft' ? `optimized-${Date.now()}` : result.id,
    chinesePrompt: parsed.chinesePrompt?.trim() || result.chinesePrompt,
    englishPrompt: parsed.englishPrompt?.trim() || result.englishPrompt,
    negativePrompt: parsed.negativePrompt?.trim() || result.negativePrompt,
    updatedAt: new Date().toISOString(),
    source: 'optimized',
  }
}

export function getPromptPolishStatus(settings: LocalAppSettings) {
  try {
    const config = resolveProviderConfig(settings)

    return {
      available: true,
      provider: config.providerLabel,
      message: `${config.providerLabel} adapter 已就绪。`,
    }
  } catch (error) {
    return {
      available: false,
      provider: providerLabels[settings.aiProvider],
      message: (error as Error).message,
    }
  }
}

export async function polishPromptWithAdapter({
  result,
  settings,
}: PromptPolishInput): Promise<PromptPolishResult> {
  const config = resolveProviderConfig(settings)
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.model,
      instructions:
        '你只返回 JSON。不要输出 Markdown，不要解释，不要改变商品事实。',
      input: buildPromptPolishInput(result),
      max_output_tokens: 1800,
    }),
  })

  const responseJson = await response.json().catch(() => undefined)

  if (!response.ok) {
    const message =
      responseJson &&
      typeof responseJson === 'object' &&
      'error' in responseJson &&
      responseJson.error &&
      typeof responseJson.error === 'object' &&
      'message' in responseJson.error &&
      typeof responseJson.error.message === 'string'
        ? responseJson.error.message
        : '模型调用失败，请检查供应商、模型名、端点或本机密钥。'

    throw new Error(message)
  }

  const text = extractTextFromResponse(responseJson)

  if (!text) {
    throw new Error('模型没有返回可用文本。')
  }

  return {
    result: createOptimizedResult(result, parsePromptResponse(text)),
    provider: config.providerLabel,
    model: config.model,
  }
}
