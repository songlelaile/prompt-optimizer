import type { AiProvider } from '../types/settings'

export type ModelProviderOption = {
  id: AiProvider
  label: string
  promptModelPlaceholder: string
  imageModelPlaceholder: string
  endpointPlaceholder: string
}

export const modelProviderOptions: ModelProviderOption[] = [
  {
    id: 'none',
    label: '不接入模型',
    promptModelPlaceholder: '规则拼装模式',
    imageModelPlaceholder: 'heuristic 图片推断',
    endpointPlaceholder: '无需端点',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    promptModelPlaceholder: '例如 gpt-5.2',
    imageModelPlaceholder: '例如 gpt-5.2',
    endpointPlaceholder: '使用官方接口时可留空',
  },
  {
    id: 'gemini',
    label: 'Gemini',
    promptModelPlaceholder: '例如 gemini-2.5-pro',
    imageModelPlaceholder: '例如 gemini-2.5-pro',
    endpointPlaceholder: '使用官方接口时可留空',
  },
  {
    id: 'doubao',
    label: '豆包',
    promptModelPlaceholder: '填写文本模型名称',
    imageModelPlaceholder: '填写视觉模型名称',
    endpointPlaceholder: '填写火山方舟或代理端点',
  },
  {
    id: 'custom',
    label: '自定义兼容接口',
    promptModelPlaceholder: '填写文本模型名称',
    imageModelPlaceholder: '填写视觉模型名称',
    endpointPlaceholder: 'https://api.example.com/v1',
  },
]
