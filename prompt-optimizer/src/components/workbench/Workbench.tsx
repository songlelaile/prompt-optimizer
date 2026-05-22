import { useEffect, useMemo, useState } from 'react'
import {
  categoryTemplates,
  compositionOptions,
  createDefaultPromptRequest,
  defaultSettings,
  lightingOptions,
  platformRules,
  requiredRiskRuleIds,
  riskRules,
  sizeOptions,
  styleTemplates,
  useCaseRules,
} from '../../data'
import {
  analyzeImage,
  analyzeImageWithModel,
  assemblePromptResult,
  buildPromptRecommendation,
  getPersistedImageModelStatus,
  getModelStatusText,
  isModelFeatureEnabled,
  getPersistedModelStatus,
  listPersistedFavorites,
  listPersistedHistory,
  parseUserDescription,
  polishPromptWithModel,
  readPersistedSettings,
  savePersistedFavorite,
  savePersistedHistory,
  savePersistedSettings,
} from '../../services'
import type {
  ImageAnalysis,
  LocalAppSettings,
  ManualOverrideKey,
  PromptRequest,
  PromptResult,
} from '../../types'
import { FavoriteTemplatePanel } from './panels/FavoriteTemplatePanel'
import { HistoryPanel } from './panels/HistoryPanel'
import { ImageAnalysisCard } from './panels/ImageAnalysisCard'
import { ImageUploadPanel } from './panels/ImageUploadPanel'
import type { UploadedImage } from './panels/ImageUploadPanel'
import { OptionComposer } from './panels/OptionComposer'
import { ProductInputCard } from './panels/ProductInputCard'
import { PromptOutputTabs } from './panels/PromptOutputTabs'
import { RecommendationCard } from './panels/RecommendationCard'
import { SettingsDialog } from './panels/SettingsDialog'
import { TopBar } from './panels/TopBar'

type WorkbenchProps = {
  runtimeLabel: string
}

type Feedback = {
  type: 'info' | 'success' | 'error'
  message: string
}

function createInitialRequest(): PromptRequest {
  return {
    ...createDefaultPromptRequest(),
    productName: '白色蕾丝女袜',
    category: 'shoes-socks',
    platform: 'taobao',
    useCase: 'product-main-image',
    size: 'main-square',
    style: 'sweet-girl',
    composition: 'center-hero',
    lighting: 'high-key-white',
    sellingPoints: ['蕾丝边', '柔软棉质', '甜美少女感'],
    audience: '年轻女性',
    userDescription: '白色女袜，甜美风，淘宝主图',
    riskRules: requiredRiskRuleIds,
    manualOverrides: {
      productName: true,
      category: true,
      platform: true,
      useCase: true,
      size: true,
      style: true,
      composition: true,
      lighting: true,
      sellingPoints: true,
      audience: true,
      riskRules: true,
    },
  }
}

function withDraftSource(result: PromptResult): PromptResult {
  return {
    ...result,
    id: 'draft',
    source: 'draft',
  }
}

function splitSellingPoints(value: string) {
  return value
    .split(/[，,、\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
        return
      }

      reject(new Error('图片读取失败，请重新选择图片。'))
    })
    reader.addEventListener('error', () =>
      reject(new Error('图片读取失败，请重新选择图片。')),
    )
    reader.readAsDataURL(file)
  })
}

function includesNormalized(source: string, keyword: string) {
  return source.trim().toLowerCase().includes(keyword.trim().toLowerCase())
}

function findByText<T>(
  items: T[],
  value: string,
  getText: (item: T) => string,
) {
  const normalizedValue = value.trim()

  if (!normalizedValue) {
    return undefined
  }

  return items.find((item) => {
    const text = getText(item)

    return includesNormalized(text, normalizedValue) ||
      includesNormalized(normalizedValue, text)
  })
}

function applyModelImageAnalysis(
  request: PromptRequest,
  analysis: ImageAnalysis,
): PromptRequest {
  const matchedCategory = findByText(
    categoryTemplates,
    analysis.categoryGuess,
    (category) => category.name,
  )
  const matchedStyle = findByText(
    styleTemplates,
    analysis.styleGuess,
    (style) => style.name,
  )
  const matchedComposition = findByText(
    compositionOptions,
    analysis.compositionGuess,
    (composition) => composition.label,
  )
  const matchedLighting = findByText(
    lightingOptions,
    analysis.lightingGuess,
    (lighting) => lighting.label,
  )
  const matchedSize = sizeOptions.find(
    (size) =>
      includesNormalized(size.sizeParam, analysis.recommendedSize) ||
      includesNormalized(size.label, analysis.recommendedSize),
  )
  const sellingPoints = Array.from(
    new Set([...analysis.materials, ...analysis.colors]),
  ).slice(0, 5)

  return {
    ...request,
    imageAnalysis: analysis,
    productName: analysis.subject || request.productName,
    category: matchedCategory?.id ?? request.category,
    style: matchedStyle?.id ?? request.style,
    composition: matchedComposition?.id ?? request.composition,
    lighting: matchedLighting?.id ?? request.lighting,
    size: matchedSize?.id ?? request.size,
    ratio: matchedSize?.ratio ?? request.ratio,
    sellingPoints: sellingPoints.length ? sellingPoints : request.sellingPoints,
    manualOverrides: {
      ...request.manualOverrides,
      productName: true,
      category: true,
      style: true,
      composition: true,
      lighting: true,
      size: true,
      sellingPoints: true,
    },
  }
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.append(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

export function Workbench({ runtimeLabel }: WorkbenchProps) {
  const [request, setRequest] = useState<PromptRequest>(() => createInitialRequest())
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null)
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null)
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(null)
  const [history, setHistory] = useState<PromptResult[]>([])
  const [favorites, setFavorites] = useState<PromptResult[]>([])
  const [settings, setSettings] = useState<LocalAppSettings>(defaultSettings)
  const [optimizedResult, setOptimizedResult] = useState<PromptResult | null>(null)
  const [isImageModelAnalyzing, setIsImageModelAnalyzing] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>({
    type: 'info',
    message: '正在加载本地历史与收藏。',
  })
  const [adoptedResultId, setAdoptedResultId] = useState<string | null>(null)

  const draftResult = useMemo(
    () => withDraftSource(assemblePromptResult(request)),
    [request],
  )
  const recommendation = useMemo(
    () => buildPromptRecommendation(request),
    [request],
  )
  const activeResult = optimizedResult ?? draftResult

  useEffect(() => {
    let mounted = true

    async function loadPersistedData() {
      try {
        const [storedHistory, storedFavorites, storedSettings] = await Promise.all([
          listPersistedHistory(),
          listPersistedFavorites(),
          readPersistedSettings(),
        ])

        if (!mounted) {
          return
        }

        setHistory(storedHistory)
        setFavorites(storedFavorites)
        setSettings(storedSettings)
        setFeedback({
          type: 'success',
          message:
            storedHistory.length || storedFavorites.length
              ? '已加载本地历史和收藏。'
              : '本地存储已就绪，暂无历史。',
        })
      } catch {
        if (mounted) {
          setFeedback({ type: 'error', message: '本地存储读取失败，已保留当前草稿。' })
        }
      }
    }

    loadPersistedData()

    return () => {
      mounted = false
    }
  }, [])

  function updateRequest(
    patch: Partial<PromptRequest>,
    manualKey?: ManualOverrideKey,
  ) {
    setRequest((current) => ({
      ...current,
      ...patch,
      manualOverrides: {
        ...current.manualOverrides,
        ...(manualKey ? { [manualKey]: true } : {}),
        ...patch.manualOverrides,
      },
    }))
    setAdoptedResultId(null)
    setOptimizedResult(null)
    setFeedback({ type: 'info', message: '草稿已更新，还未写入历史。' })
  }

  function handleTextFieldChange(
    field: 'productName' | 'audience' | 'userDescription',
    value: string,
  ) {
    updateRequest({ [field]: value }, field === 'userDescription' ? undefined : field)
  }

  function handleSellingPointsChange(value: string) {
    updateRequest({ sellingPoints: splitSellingPoints(value) }, 'sellingPoints')
  }

  function handleParseDescription() {
    if (!request.userDescription.trim()) {
      setFeedback({ type: 'error', message: '先输入一句自然语言需求。' })
      return
    }

    const parsed = parseUserDescription(request.userDescription)
    updateRequest({
      ...parsed.promptRequest,
      manualOverrides: {
        ...request.manualOverrides,
        productName: Boolean(parsed.promptRequest.productName),
        platform: Boolean(parsed.promptRequest.platform),
        useCase: Boolean(parsed.promptRequest.useCase),
        style: Boolean(parsed.promptRequest.style),
        category: Boolean(parsed.promptRequest.category),
      },
    })
    setFeedback({ type: 'success', message: '已从自然语言中解析商品、平台、用途和风格。' })
  }

  function handleOptionSelect(key: ManualOverrideKey, value: string) {
    updateRequest({ [key]: value }, key)
  }

  function handleRiskToggle(riskRuleId: string) {
    const riskRule = riskRules.find((item) => item.id === riskRuleId)

    if (riskRule?.required && request.riskRules.includes(riskRuleId)) {
      setFeedback({ type: 'info', message: '强制风险限制会始终保留。' })
      return
    }

    const riskRuleIds = request.riskRules.includes(riskRuleId)
      ? request.riskRules.filter((id) => id !== riskRuleId)
      : [...request.riskRules, riskRuleId]

    updateRequest({ riskRules: riskRuleIds }, 'riskRules')
  }

  function handleResetRecommendation() {
    const nextRequest = {
      ...request,
      manualOverrides: {
        productName: request.manualOverrides.productName,
        sellingPoints: request.manualOverrides.sellingPoints,
        audience: request.manualOverrides.audience,
        riskRules: request.manualOverrides.riskRules,
      },
    }
    const normalized = buildPromptRecommendation(nextRequest).request

    setRequest(normalized)
    setAdoptedResultId(null)
    setOptimizedResult(null)
    setFeedback({ type: 'success', message: '已恢复系统推荐组合。' })
  }

  async function handleImageSelected(file: File) {
    const previewUrl = URL.createObjectURL(file)
    const nextImage = {
      name: file.name,
      size: file.size,
      previewUrl,
    }

    setUploadedImage((current) => {
      if (current?.previewUrl) {
        URL.revokeObjectURL(current.previewUrl)
      }

      return nextImage
    })
    setSelectedImageFile(file)
    setIsImageModelAnalyzing(false)
    setFeedback({
      type: 'info',
      message: isModelFeatureEnabled(settings, 'image-analysis')
        ? '图片已载入，先做本地基础推断，可手动点击模型反推。'
        : '图片已载入，正在进行基础推断。',
    })

    const analysis = await analyzeImage(file)
    setImageAnalysis(analysis)
    setRequest((current) => ({
      ...current,
      imageAnalysis: analysis,
      productName: current.productName || analysis.subject,
    }))
    setOptimizedResult(null)
    setFeedback({
      type: 'success',
      message: isModelFeatureEnabled(settings, 'image-analysis')
        ? '图片基础推断已完成，可点击模型反推调用真实视觉 adapter。'
        : '图片基础推断已完成，来源标记为 heuristic。',
    })
  }

  async function handleModelImageAnalysis() {
    if (!selectedImageFile) {
      setFeedback({ type: 'error', message: '请先上传一张图片。' })
      return
    }

    if (!settings.imageAnalysisEnabled) {
      setFeedback({ type: 'error', message: '请先在设置区开启图片反推入口。' })
      return
    }

    setIsImageModelAnalyzing(true)
    setFeedback({ type: 'info', message: '正在检查视觉模型 adapter。' })

    try {
      const status = await getPersistedImageModelStatus(settings)

      if (!status.available) {
        setFeedback({ type: 'error', message: status.message })
        return
      }

      const imageDataUrl = await readFileAsDataUrl(selectedImageFile)

      setFeedback({ type: 'info', message: `正在调用 ${status.provider} 反推图片。` })

      const result = await analyzeImageWithModel({
        fileName: selectedImageFile.name,
        imageDataUrl,
        settings,
        productName: request.productName,
        userDescription: request.userDescription,
      })

      setImageAnalysis(result.analysis)
      setRequest((current) => applyModelImageAnalysis(current, result.analysis))
      setOptimizedResult(null)
      setAdoptedResultId(null)
      setFeedback({
        type: 'success',
        message: `${result.provider} 已完成图片反推，并写入当前选项。`,
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: (error as Error).message || '视觉模型反推失败，请检查配置。',
      })
    } finally {
      setIsImageModelAnalyzing(false)
    }
  }

  function handleGenerate() {
    let sourceRequest = request

    if (!sourceRequest.productName.trim() && sourceRequest.userDescription.trim()) {
      const parsed = parseUserDescription(sourceRequest.userDescription)
      sourceRequest = {
        ...sourceRequest,
        ...parsed.promptRequest,
        manualOverrides: {
          ...sourceRequest.manualOverrides,
          productName: Boolean(parsed.promptRequest.productName),
          platform: Boolean(parsed.promptRequest.platform),
          useCase: Boolean(parsed.promptRequest.useCase),
          style: Boolean(parsed.promptRequest.style),
          category: Boolean(parsed.promptRequest.category),
        },
      }
      setRequest(sourceRequest)
    }

    if (!sourceRequest.productName.trim()) {
      setFeedback({ type: 'error', message: '请补充商品名称或自然语言需求后再生成。' })
      return
    }

    setAdoptedResultId(null)
    setOptimizedResult(null)
    setFeedback({
      type: 'success',
      message: isModelFeatureEnabled(settings, 'prompt-polish')
        ? '已生成正式结果，可点击润色调用真实模型 adapter。'
        : '已生成正式结果，点击采用后写入本地历史。',
    })
  }

  async function handleAdopt() {
    try {
      const adoptedResult =
        optimizedResult ?? assemblePromptResult(request)
      const storedHistory = await savePersistedHistory(adoptedResult)

      setHistory(storedHistory)
      setAdoptedResultId(adoptedResult.id)
      setFeedback({ type: 'success', message: '已采用当前结果，并写入本地历史。' })
    } catch {
      setFeedback({ type: 'error', message: '历史写入失败，请稍后重试。' })
    }
  }

  async function handleCopy(promptText: string, label: string) {
    await copyText(promptText)
    setFeedback({ type: 'success', message: `${label} 已复制。` })
  }

  async function handleFavorite() {
    try {
      const favoriteResult = {
        ...(optimizedResult ?? assemblePromptResult(request)),
        isFavorite: true,
      }
      const storedFavorites = await savePersistedFavorite(favoriteResult)

      setFavorites(storedFavorites)
      setFeedback({ type: 'success', message: '已收藏当前组合，并写入本地收藏。' })
    } catch {
      setFeedback({ type: 'error', message: '收藏写入失败，请稍后重试。' })
    }
  }

  function handleRestoreFavorite(result: PromptResult) {
    setRequest(result.selectedOptions)
    setAdoptedResultId(null)
    setOptimizedResult(null)
    setFeedback({ type: 'success', message: '已从收藏模板恢复选项。' })
  }

  async function handleSaveSettings(nextSettings: LocalAppSettings) {
    try {
      const storedSettings = await savePersistedSettings(nextSettings)

      setSettings(storedSettings)
      setOptimizedResult(null)
      setFeedback({
        type: 'success',
        message: `设置已保存：${getModelStatusText(storedSettings)}。`,
      })
    } catch {
      setFeedback({ type: 'error', message: '设置写入失败，请稍后重试。' })
    }
  }

  async function handlePolishPrompt() {
    if (!settings.promptPolishEnabled) {
      setFeedback({ type: 'error', message: '请先在设置区开启 Prompt 润色入口。' })
      return
    }

    setFeedback({ type: 'info', message: '正在检查真实模型 adapter。' })

    try {
      const status = await getPersistedModelStatus(settings)

      if (!status.available) {
        setFeedback({ type: 'error', message: status.message })
        return
      }

      setFeedback({ type: 'info', message: `正在调用 ${status.provider} 润色 Prompt。` })

      const polished = await polishPromptWithModel({
        result: activeResult,
        settings,
      })

      setOptimizedResult(polished.result)
      setAdoptedResultId(null)
      setFeedback({
        type: 'success',
        message: `${polished.provider} 已返回润色结果，可复制或采用。`,
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: (error as Error).message || '模型润色失败，请检查配置。',
      })
    }
  }

  return (
    <main className="app-shell">
      <TopBar runtimeLabel={runtimeLabel} feedback={feedback} />

      <section className="workbench-grid" aria-label="电商视觉提示词工作台">
        <aside className="workbench-column left-column" aria-label="输入与图片反推">
          <ImageUploadPanel
            uploadedImage={uploadedImage}
            onImageSelected={handleImageSelected}
          />
          <ImageAnalysisCard
            analysis={imageAnalysis}
            canAnalyzeWithModel={Boolean(selectedImageFile)}
            isModelAnalyzing={isImageModelAnalyzing}
            onModelAnalyze={handleModelImageAnalysis}
            recommendation={recommendation}
          />
          <ProductInputCard
            request={request}
            onFieldChange={handleTextFieldChange}
            onSellingPointsChange={handleSellingPointsChange}
            onParseDescription={handleParseDescription}
          />
        </aside>

        <section className="workbench-column middle-column" aria-label="选项组合与推荐">
          <OptionComposer
            request={draftResult.selectedOptions}
            sizes={sizeOptions}
            platforms={platformRules}
            useCases={useCaseRules}
            categories={categoryTemplates}
            styles={styleTemplates}
            compositions={compositionOptions}
            lighting={lightingOptions}
            risks={riskRules}
            onOptionSelect={handleOptionSelect}
            onRiskToggle={handleRiskToggle}
            onResetRecommendation={handleResetRecommendation}
          />
          <RecommendationCard recommendation={recommendation} />
        </section>

        <section className="workbench-column right-column" aria-label="Prompt 输出与操作">
          <PromptOutputTabs
            result={activeResult}
            adoptedResultId={adoptedResultId}
            feedback={feedback}
            onGenerate={handleGenerate}
            onAdopt={handleAdopt}
            onCopy={handleCopy}
            onFavorite={handleFavorite}
            onPolish={handlePolishPrompt}
          />
        </section>
      </section>

      <section className="bottom-grid" aria-label="历史记录与模板">
        <HistoryPanel results={history} fallbackResult={activeResult} />
        <FavoriteTemplatePanel
          results={favorites}
          fallbackResult={activeResult}
          onRestore={handleRestoreFavorite}
        />
        <SettingsDialog
          runtimeLabel={runtimeLabel}
          settings={settings}
          onSaveSettings={handleSaveSettings}
        />
      </section>
    </main>
  )
}
