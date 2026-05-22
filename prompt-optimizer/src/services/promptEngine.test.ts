import { describe, expect, it } from 'vitest'
import {
  assemblePromptResult,
  buildPromptRecommendation,
  getModelStatusText,
  isModelFeatureEnabled,
  parseUserDescription,
} from './index'

describe('prompt engine', () => {
  it('parses a simple Taobao main-image request and generates three prompts', () => {
    const parsed = parseUserDescription('白色女袜，甜美风，淘宝主图')
    const result = assemblePromptResult(parsed.promptRequest)

    expect(parsed.promptRequest.productName).toBe('白色女袜')
    expect(parsed.promptRequest.platform).toBe('taobao')
    expect(parsed.promptRequest.useCase).toBe('product-main-image')
    expect(parsed.promptRequest.style).toBe('sweet-girl')
    expect(parsed.promptRequest.category).toBe('shoes-socks')
    expect(result.chinesePrompt).toContain('角色定位')
    expect(result.chinesePrompt).toContain('白色女袜')
    expect(result.englishPrompt).toContain('Professional ecommerce product photography')
    expect(result.negativePrompt).toContain('文字')
    expect(result.negativePrompt).toContain('水印')
    expect(result.negativePrompt).toContain('二维码')
    expect(result.sizeParam).toBe('2048x2048')
  })

  it('passes the P0 prompt quality checklist', () => {
    const result = assemblePromptResult({
      productName: '白色蕾丝女袜',
      platform: 'taobao',
      useCase: 'product-main-image',
      category: 'shoes-socks',
      style: 'sweet-girl',
      composition: 'center-hero',
      lighting: 'high-key-white',
      sellingPoints: ['蕾丝边', '柔软棉质', '甜美少女感'],
      audience: '年轻女性',
    })

    const requiredChineseSections = [
      '商品锁定',
      '平台用途',
      '尺寸比例',
      '类别表现重点',
      '风格氛围',
      '构图镜头',
      '光线材质',
      '转化目标',
      '风险限制',
    ]
    requiredChineseSections.forEach((section) => {
      expect(result.chinesePrompt).toContain(section)
    })

    const requiredNegativeTerms = [
      '文字',
      '水印',
      '二维码',
      '价格',
      '促销标签',
      '无关品牌 Logo',
      '侵权 IP',
      '商品变形',
      '低清晰度',
      '材质错误',
      '颜色错误',
      '多余配件',
      '主体被裁切',
      '比例错误',
    ]
    requiredNegativeTerms.forEach((term) => {
      expect(result.negativePrompt).toContain(term)
    })
  })

  it('recommends a vertical poster format for a Xiaohongshu seeding cover', () => {
    const result = assemblePromptResult({
      productName: '轻薄防晒衫',
      platform: 'xiaohongshu',
      useCase: 'seeding-cover',
      category: 'womenswear',
      style: 'natural-life',
    })

    expect(result.sizeParam).toBe('1024x1536')
    expect(result.selectedOptions.composition).toBe('handheld')
    expect(result.chinesePrompt).toContain('小红书')
    expect(result.chinesePrompt).toContain('种草封面')
    expect(result.chinesePrompt).toContain('真实生活')
  })

  it('keeps manual size overrides while still adding Amazon risk rules', () => {
    const recommendation = buildPromptRecommendation({
      productName: '玻璃精华瓶',
      platform: 'amazon',
      useCase: 'product-main-image',
      category: 'beauty-skincare',
      size: 'landscape-4k',
      manualOverrides: {
        size: true,
      },
    })
    const result = assemblePromptResult(recommendation.request)

    expect(result.selectedOptions.size).toBe('landscape-4k')
    expect(result.sizeParam).toBe('3840x2160')
    expect(result.negativePrompt).toContain('文字')
    expect(result.negativePrompt).toContain('标签扭曲')
    expect(result.chinesePrompt).toContain('亚马逊')
    expect(result.chinesePrompt).toContain('玻璃精华瓶')
  })

  it('keeps model feature switches off until a provider is configured', () => {
    expect(
      isModelFeatureEnabled(
        {
          defaultPlatform: 'taobao',
          defaultUseCase: 'product-main-image',
          defaultSize: 'main-square',
          defaultCategory: 'shoes-socks',
          storageMode: 'json',
          aiProvider: 'none',
          promptModel: '',
          imageModel: '',
          customEndpoint: '',
          imageAnalysisEnabled: true,
          promptPolishEnabled: true,
        },
        'image-analysis',
      ),
    ).toBe(false)

    expect(
      getModelStatusText({
        defaultPlatform: 'taobao',
        defaultUseCase: 'product-main-image',
        defaultSize: 'main-square',
        defaultCategory: 'shoes-socks',
        storageMode: 'json',
        aiProvider: 'openai',
        promptModel: 'gpt-5.2',
        imageModel: 'gpt-5.2',
        customEndpoint: '',
        imageAnalysisEnabled: true,
        promptPolishEnabled: false,
      }),
    ).toBe('OpenAI / 图片反推')
  })
})
