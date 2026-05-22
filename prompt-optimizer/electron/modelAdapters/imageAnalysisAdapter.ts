import type {
  ImageModelAnalysisInput,
  ImageModelAnalysisResult,
} from '../../src/types/model'
import type { ImageAnalysis } from '../../src/types/prompt'
import type { AiProvider, LocalAppSettings } from '../../src/types/settings'

type ProviderConfig = {
  apiKey: string
  endpoint: string
  model: string
  providerLabel: string
}

type ParsedImageAnalysis = Partial<Omit<ImageAnalysis, 'source'>>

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
  const model = settings.imageModel.trim() || settings.promptModel.trim()

  if (!model) {
    throw new Error('请先在设置区填写视觉模型名称。')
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

  throw new Error(`${providerLabels[settings.aiProvider]} 视觉 adapter 尚未接入。`)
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

function parseImageAnalysis(value: string): ParsedImageAnalysis {
  try {
    return JSON.parse(stripJsonFence(value)) as ParsedImageAnalysis
  } catch {
    throw new Error('视觉模型返回格式无法解析，请重试或调整模型。')
  }
}

function toText(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function toStringList(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) {
    return fallback
  }

  const items = value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)

  return items.length ? items.slice(0, 6) : fallback
}

function toConfidence(value: unknown) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 0.72
  }

  return Math.min(0.95, Math.max(0.2, value))
}

function normalizeAnalysis(parsed: ParsedImageAnalysis, fileName: string): ImageAnalysis {
  return {
    subject: toText(parsed.subject, fileName.replace(/\.[a-z0-9]+$/i, '') || '待识别商品'),
    categoryGuess: toText(parsed.categoryGuess, '电商商品'),
    materials: toStringList(parsed.materials, ['真实材质', '清晰边缘']),
    colors: toStringList(parsed.colors, ['主体色', '背景色']),
    styleGuess: toText(parsed.styleGuess, '高转化商业图'),
    compositionGuess: toText(parsed.compositionGuess, '主体居中构图'),
    lightingGuess: toText(parsed.lightingGuess, '柔和商业光'),
    backgroundGuess: toText(parsed.backgroundGuess, '干净电商背景'),
    recommendedUseCases: toStringList(parsed.recommendedUseCases, [
      '商品主图',
      '种草封面',
    ]),
    recommendedSize: toText(parsed.recommendedSize, '2048x2048 px'),
    confidence: toConfidence(parsed.confidence),
    source: 'model',
  }
}

function buildImageAnalysisPrompt(input: ImageModelAnalysisInput) {
  return [
    '请作为资深电商视觉分析师，对上传图片做结构化反推。',
    '只分析图片中能直接观察到的商品、材质、颜色、风格、构图、光线和背景。',
    '不要猜测品牌、价格、销量、功效承诺、平台数据或看不见的信息。',
    '输出必须是 JSON，不要解释，不要 Markdown。',
    'JSON 字段必须为：subject, categoryGuess, materials, colors, styleGuess, compositionGuess, lightingGuess, backgroundGuess, recommendedUseCases, recommendedSize, confidence。',
    'materials/colors/recommendedUseCases 必须是字符串数组，confidence 是 0 到 1 的数字。',
    '',
    `文件名：${input.fileName}`,
    `用户已填商品名：${input.productName?.trim() || '未填写'}`,
    `用户需求描述：${input.userDescription?.trim() || '未填写'}`,
  ].join('\n')
}

function assertImageDataUrl(value: string) {
  if (!value.startsWith('data:image/')) {
    throw new Error('图片数据格式不正确，请重新选择图片。')
  }
}

export function getImageAnalysisStatus(settings: LocalAppSettings) {
  try {
    const config = resolveProviderConfig(settings)

    return {
      available: true,
      provider: config.providerLabel,
      message: `${config.providerLabel} 视觉 adapter 已就绪。`,
    }
  } catch (error) {
    return {
      available: false,
      provider: providerLabels[settings.aiProvider],
      message: (error as Error).message,
    }
  }
}

export async function analyzeImageWithAdapter(
  input: ImageModelAnalysisInput,
): Promise<ImageModelAnalysisResult> {
  assertImageDataUrl(input.imageDataUrl)

  const config = resolveProviderConfig(input.settings)
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.model,
      instructions:
        '你只返回 JSON。不要输出 Markdown，不要猜测图片中不可见的信息。',
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: buildImageAnalysisPrompt(input),
            },
            {
              type: 'input_image',
              image_url: input.imageDataUrl,
              detail: 'low',
            },
          ],
        },
      ],
      max_output_tokens: 1200,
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
        : '视觉模型调用失败，请检查供应商、模型名、端点或本机密钥。'

    throw new Error(message)
  }

  const text = extractTextFromResponse(responseJson)

  if (!text) {
    throw new Error('视觉模型没有返回可用文本。')
  }

  return {
    analysis: normalizeAnalysis(parseImageAnalysis(text), input.fileName),
    provider: config.providerLabel,
    model: config.model,
  }
}
